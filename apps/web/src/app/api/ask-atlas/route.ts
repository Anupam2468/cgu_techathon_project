import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  CAVEATS,
  DOMAINS,
  DOMAINS_BY_ID,
  METRICS,
  METRICS_BY_ID,
  SOURCES_BY_ID,
  type Metric,
} from '@/data';
import { formatMetricValue } from '@/lib/format';

const RequestSchema = z.object({
  question: z.string().min(2).max(1000),
  metricId: z.string().optional(),
  domainId: z.union([z.string(), z.number()]).optional(),
});

function buildLocalGroundedAnswer(
  question: string,
  metricId?: string,
  domainId?: string | number
) {
  const normalizedQ = question.toLowerCase();
  const normalizedDomainId =
    typeof domainId === 'number'
      ? `d${domainId}`
      : domainId && !domainId.startsWith('d') && /^\d+$/.test(domainId)
        ? `d${domainId}`
        : domainId;

  const matchedMetrics: Metric[] = [];

  if (metricId && METRICS_BY_ID[metricId]) {
    matchedMetrics.push(METRICS_BY_ID[metricId]);
  }

  for (const m of METRICS) {
    if (matchedMetrics.length >= 4) break;
    if (matchedMetrics.some((x) => x.id === m.id)) continue;
    const hay = `${m.id} ${m.label} ${m.definition ?? ''} ${m.caveat ?? ''}`.toLowerCase();
    const tokens = normalizedQ.split(/\s+/).filter((t) => t.length > 2);
    if (tokens.some((tok) => hay.includes(tok))) {
      matchedMetrics.push(m);
    }
  }

  if (matchedMetrics.length === 0 && normalizedDomainId) {
    matchedMetrics.push(
      ...METRICS.filter((m) => m.domainIds.includes(normalizedDomainId)).slice(0, 3)
    );
  }

  if (matchedMetrics.length === 0) {
    matchedMetrics.push(
      METRICS_BY_ID['cpi_2025']!,
      METRICS_BY_ID['gst_itc_fy26']!,
      METRICS_BY_ID['court_backlog']!
    );
  }

  const domainObj = normalizedDomainId ? DOMAINS_BY_ID[normalizedDomainId] : undefined;
  const matchedCaveats = CAVEATS.filter((c) =>
    matchedMetrics.some((m) => c.metricIds.includes(m.id))
  ).slice(0, 2);

  const citationIds = Array.from(
    new Set(matchedMetrics.flatMap((m) => m.sourceIds))
  );
  const citations = citationIds
    .map((id) => SOURCES_BY_ID[id])
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => ({
      id: s.id,
      refNo: s.refNo,
      title: s.title,
      publisher: s.publisher,
      url: s.url,
    }));

  const metricLines = matchedMetrics.map((m) => {
    const val = formatMetricValue(m.value, m.unit);
    const delta = m.deltaText ? ` (${m.deltaText})` : '';
    return `• ${m.label}: ${val}${delta} [${m.confidence}, as of ${m.asOf}]`;
  });

  const caveatText =
    matchedCaveats.length > 0
      ? `\n\nMethodological Caveats:\n${matchedCaveats
          .map((c) => `• Caveat #${c.number} (${c.title}): ${c.body}`)
          .join('\n')}`
      : '';

  const domainContext = domainObj
    ? `Context: Domain ${domainObj.number} — ${domainObj.title} (${domainObj.kpi2031Target}).\n\n`
    : '';

  const answer = `${domainContext}Grounded Integrity Atlas Evidence:\n${metricLines.join(
    '\n'
  )}${caveatText}`;

  return {
    mode: 'local-deterministic-evidence-fallback',
    answer,
    matchedMetricIds: matchedMetrics.map((m) => m.id),
    matchedCaveatIds: matchedCaveats.map((c) => c.id),
    citations,
    domainsCount: DOMAINS.length,
  };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { question, metricId, domainId } = parsed.data;
  const numericDomainId =
    typeof domainId === 'number'
      ? domainId
      : domainId && /^d(\d+)$/.test(domainId)
        ? Number(domainId.slice(1))
        : undefined;

  const analystUrl = process.env.AI_ANALYST_URL ?? 'http://localhost:8090/analyze';

  try {
    const upstream = await fetch(analystUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        metric_id: metricId,
        domain_id: numericDomainId,
      }),
      signal: AbortSignal.timeout(3000),
    });

    if (upstream.ok) {
      const data = await upstream.json();
      return NextResponse.json({
        mode: data.mode ?? 'ai-analyst-service',
        answer: data.answer ?? data.response ?? JSON.stringify(data),
        citations: data.citations ?? [],
        matchedMetricIds: data.matched_metric_ids ?? (metricId ? [metricId] : []),
        matchedCaveatIds: data.matched_caveat_ids ?? [],
      });
    }
  } catch {
    // Expected when Python service on :8090 is offline or times out after 3s.
  }

  return NextResponse.json(buildLocalGroundedAnswer(question, metricId, domainId));
}
