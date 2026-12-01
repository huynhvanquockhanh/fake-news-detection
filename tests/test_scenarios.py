"""Kiểm thử kịch bản nhập liệu mới cho hệ thống phát hiện tin tức giả (G4.2)."""
from pathlib import Path
import sys
import joblib
import pytest

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.append(str(ROOT_DIR / "src"))
from fakenews.preprocess import preprocess  # noqa: E402

MODEL_PATH = ROOT_DIR / "models" / "best_model_final.joblib"


@pytest.fixture(scope="module")
def model():
    return joblib.load(MODEL_PATH)


def test_scenario_1_authentic_economic_news(model):
    text = (
        "The central bank announced on Wednesday that benchmark interest rates will remain unchanged "
        "as policymakers evaluate quarterly inflation reports and employment growth across major sectors."
    )
    cleaned = preprocess(text)
    pred = model.predict([cleaned])[0]
    prob_real = model.predict_proba([cleaned])[0][0]
    assert pred == 0
    assert prob_real > 0.75


def test_scenario_2_sensational_fake_news(model):
    text = (
        "SHOCKING BOMBSHELL! Leaked secret files prove global elites are shutting down the internet "
        "tomorrow! Mainstream media hides the truth! Share immediately before this gets deleted!"
    )
    cleaned = preprocess(text)
    pred = model.predict([cleaned])[0]
    prob_fake = model.predict_proba([cleaned])[0][1]
    assert pred == 1
    assert prob_fake > 0.85


def test_scenario_3_noisy_html_and_urls(model):
    text = (
        "<p>BREAKING NEWS!!!</p> Visit http://fake-news-alert.xyz/leak now!! "
        "Secret government conspiracy exposed overnight, wake up people and share everywhere!!!"
    )
    cleaned = preprocess(text)
    assert "<p>" not in cleaned
    assert "http" not in cleaned
    assert model.predict([cleaned])[0] == 1


def test_scenario_4_uppercase_shouting_style(model):
    text = (
        "FEDERAL RESERVE OFFICIALS CONFIRMED THAT INFLATION DATA SHOWS STEADY IMPROVEMENT "
        "FOLLOWING THE TWO-DAY POLICY MEETING IN WASHINGTON ON THURSDAY."
    )
    cleaned = preprocess(text)
    assert model.predict([cleaned])[0] == 0


def test_scenario_5_empty_or_whitespace_input():
    assert preprocess("   \n\t  ") == ""