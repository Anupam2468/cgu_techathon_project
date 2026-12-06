"""Unit and FastAPI TestClient tests for the SatyaSetu AI Analyst service."""

from __future__ import annotations

import sys
import unittest
from pathlib import Path
from unittest.mock import AsyncMock, patch

import httpx
from fastapi.testclient import TestClient

_SERVICE_DIR = Path(__file__).resolve().parent
if str(_SERVICE_DIR) not in sys.path:
    sys.path.insert(0, str(_SERVICE_DIR))

import analyst_data  # noqa: E402
import main  # noqa: E402


class TestAnalystData(unittest.TestCase):
    """Verify the canonical evidence dataset, 6 domains, and 8 caveats."""

    def test_domains_and_caveats_counts(self) -> None:
        self.assertEqual(len(analyst_data.DOMAINS), 6)
        self.assertEqual(len(analyst_data.CAVEATS), 8)
        self.assertEqual(len(analyst_data.list_caveats()), 8)

    def test_tool_lookups(self) -> None:
        cpi = analyst_data.lookup_metric("cpi_2025")
        self.assertIn("39 / 100", cpi["value"])
        self.assertTrue(cpi["caveats"])

        dom4 = analyst_data.lookup_domain(4)
        self.assertEqual(dom4["id"], 4)
        self.assertTrue(any("150" in r for r in dom4["key_reforms"]))

        missing = analyst_data.lookup_metric("nonexistent")
        self.assertIn("error", missing)


class TestAnalystAPI(unittest.TestCase):
    """Verify /health and /analyze behavior via FastAPI TestClient."""

    def setUp(self) -> None:
        self.client = TestClient(main.app)

    def test_health_offline_fallback_mode(self) -> None:
        with patch.object(
            httpx.AsyncClient,
            "get",
            new=AsyncMock(side_effect=httpx.ConnectError("Ollama offline")),
        ):
            resp = self.client.get("/health")
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["mode"], "deterministic-evidence-fallback")
        self.assertEqual(body["available_models"], [])
        self.assertIn("11434", body["ollama_url"])

    def test_health_online_ollama_mode(self) -> None:
        mock_response = httpx.Response(
            status_code=200,
            json={"models": [{"name": "llama3.2:latest"}, {"name": "qwen2.5:7b"}]},
            request=httpx.Request("GET", "http://localhost:11434/api/tags"),
        )
        with patch.object(httpx.AsyncClient, "get", new=AsyncMock(return_value=mock_response)):
            resp = self.client.get("/health")
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["mode"], "antigravity-ollama")
        self.assertEqual(body["available_models"], ["llama3.2:latest", "qwen2.5:7b"])

    def test_analyze_metric_offline_fallback(self) -> None:
        with patch.object(
            httpx.AsyncClient,
            "get",
            new=AsyncMock(side_effect=httpx.ConnectError("Ollama offline")),
        ):
            resp = self.client.post(
                "/analyze",
                json={
                    "question": "Explain the FY26 fake GST ITC trend and any caveats.",
                    "metric_id": "gst_itc_fy26",
                },
            )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["mode"], "deterministic-evidence-fallback")
        self.assertIsNone(body["model"])
        self.assertIn("74,782", body["answer"])
        self.assertIn("gst_itc_fy26", body["matched_metrics"])
        self.assertTrue(len(body["citations"]) >= 1)
        self.assertTrue(len(body["caveats"]) >= 1)

    def test_analyze_domain4_offline_fallback(self) -> None:
        with patch.object(
            httpx.AsyncClient,
            "get",
            new=AsyncMock(side_effect=httpx.ConnectError("Ollama offline")),
        ):
            resp = self.client.post(
                "/analyze",
                json={
                    "question": "How do 150 FTSCs address court backlog and ED/Lokpal bottlenecks?",
                    "domain_id": 4,
                },
            )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["mode"], "deterministic-evidence-fallback")
        self.assertIn(4, body["matched_domains"])
        self.assertIn("668.5", body["answer"])
        self.assertIn("0.891", body["answer"])
        self.assertIn("5.93", body["answer"])
        self.assertIn("0.68%", body["answer"])
        self.assertIn("0.04%", body["answer"])

    def test_analyze_graceful_fallback_when_agent_errors(self) -> None:
        mock_response = httpx.Response(
            status_code=200,
            json={"models": [{"name": "llama3.2:latest"}]},
            request=httpx.Request("GET", "http://localhost:11434/api/tags"),
        )
        with (
            patch.object(httpx.AsyncClient, "get", new=AsyncMock(return_value=mock_response)),
            patch.object(main.Agent, "__aenter__", new=AsyncMock(side_effect=RuntimeError("boom"))),
        ):
            resp = self.client.post(
                "/analyze",
                json={"question": "Why is India CPI at 39/100?"},
            )
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(body["mode"], "deterministic-evidence-fallback")
        self.assertIn("39", body["answer"])
        self.assertIn("cpi_2025", body["matched_metrics"])


if __name__ == "__main__":
    unittest.main()
