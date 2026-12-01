"""Tiền xử lý văn bản: làm sạch và loại dấu hiệu rò rỉ nhãn."""
import html
import re
import unicodedata

_TAG = re.compile(r"<[^>]+>")
_URL = re.compile(r"https?://\S+|www\.\S+|pic\.twitter\.com/\S+")
_SPACES = re.compile(r"\s+")

# Ví dụ đầu bài của Reuters: "WASHINGTON (Reuters) - ..."
_SOURCE_PREFIX = re.compile(r"^\s*[A-Z][A-Za-z .,'/-]{1,40}\(Reuters\)\s*[-–—]\s*")

# Loại bỏ cụm chú thích ảnh/nguồn tin còn sót trong nội dung (Getty Images, Flickr, Reuters, 21st Century Wire...)
_PHOTO_CREDITS = re.compile(
    r"\b(?:featured\s+image\s+via|image\s+via|photo\s+by|via|source)\s*:?\s*"
    r"(?:getty\s*images?|flickr|wikimedia(?:\s+commons)?|screengrab|screenshot|reuters|twitter|youtube|21wire|21st\s+century\s+wire)\b",
    re.IGNORECASE,
)

# Các từ khóa siêu dữ liệu (metadata), hãng ảnh, nhiếp ảnh gia đặc trưng của dataset ISOT
_LEAKAGE_WORDS = re.compile(
    r"\b(?:getty(?:\s*images?)?|flickr|wikimedia|screengrab|screenshot|filessupport|"
    r"21wire|21st\s+century\s+wire|tmsmrt|factbox|somodevilla|mcnamee|angerer|reuters)\b",
    re.IGNORECASE,
)

# Tách chữ và số bị dính liền nhau (ví dụ: "2017trump" -> "2017 trump", "2016the" -> "2016 the")
_DIGIT_WORD_SPLIT = re.compile(r"(?<=\d)(?=[A-Za-z])|(?<=[A-Za-z])(?=\d)")


def clean_text(text: str) -> str:
    """Bỏ thẻ HTML, giải mã ký tự đặc biệt, chuẩn hóa Unicode (NFC), tách số-chữ dính và gộp khoảng trắng."""
    if not isinstance(text, str):
        return ""
    text = html.unescape(text)
    text = _TAG.sub(" ", text)
    text = _URL.sub(" ", text)
    text = unicodedata.normalize("NFC", text)
    text = _DIGIT_WORD_SPLIT.sub(" ", text)
    return _SPACES.sub(" ", text).strip()


def strip_source_prefix(text: str) -> str:
    """Bỏ tiền tố tên hãng tin và các dấu hiệu nguồn ảnh/metadata rò rỉ nhãn."""
    text = _SOURCE_PREFIX.sub("", text, count=1)
    text = _PHOTO_CREDITS.sub(" ", text)
    text = _LEAKAGE_WORDS.sub(" ", text)
    return _SPACES.sub(" ", text).strip()


def preprocess(text: str, remove_source_prefix: bool = True) -> str:
    text = clean_text(text)
    return strip_source_prefix(text) if remove_source_prefix else text