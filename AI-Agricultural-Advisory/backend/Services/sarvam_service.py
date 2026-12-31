from io import BytesIO
import base64
import asyncio
import os

from sarvamai import AsyncSarvamAI
from dotenv import load_dotenv



load_dotenv(r"D:\Infosys_Springboard\AI-Driven-Smart-Farming-Assistant-with-Multilingual-Agricultural-Guidance-and-Farmer-Supp-AUG-2026\AI-Agricultural-Advisory\backend\.env")


SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

if not SARVAM_API_KEY:
    raise RuntimeError(
        "SARVAM_API_KEY is not configured in .env"
    )


client = AsyncSarvamAI(
    api_subscription_key=SARVAM_API_KEY
)


async def detect_language(text: str) -> str:

    if not text or not text.strip():
        raise ValueError(
            "Text cannot be empty"
        )

    response = await client.text.identify_language(
        input=text
    )

    language_code = response.language_code

    if not language_code:
        raise RuntimeError(
            "Could not detect the language"
        )

    return language_code



async def translate_to_english(
    text: str,
    source_language: str
) -> str:

    if not text or not text.strip():
        raise ValueError(
            "Text cannot be empty"
        )

    if source_language == "en-IN":
        return text

    response = await client.text.translate(
        input=text,
        source_language_code=source_language,
        target_language_code="en-IN",
        model="mayura:v1"
    )

    translated_text = response.translated_text

    if not translated_text:
        raise RuntimeError(
            "Translation to English failed"
        )

    return translated_text


async def translate_from_english(
    text: str,
    target_language: str
) -> str:

    if not text or not text.strip():
        raise ValueError(
            "Text cannot be empty"
        )

    if target_language == "en-IN":
        return text

    MAX_CHARS = 1000

    if len(text) <= MAX_CHARS:

        response = await client.text.translate(
            input=text,
            source_language_code="en-IN",
            target_language_code=target_language,
            model="mayura:v1"
        )

        translated_text = response.translated_text

        if not translated_text:
            raise RuntimeError(
                "Translation from English failed"
            )

        return translated_text


    chunks = []

    remaining_text = text.strip()

    while len(remaining_text) > MAX_CHARS:

        split_position = remaining_text.rfind(
            "\n",
            0,
            MAX_CHARS
        )
        if split_position == -1:

            split_position = remaining_text.rfind(
                ". ",
                0,
                MAX_CHARS
            )

            if split_position != -1:
                split_position += 1

        if split_position == -1:

            split_position = remaining_text.rfind(
                " ",
                0,
                MAX_CHARS
            )

      
        if split_position == -1:
            split_position = MAX_CHARS

        chunks.append(
            remaining_text[:split_position].strip()
        )

        remaining_text = (
            remaining_text[split_position:]
            .strip()
        )

    if remaining_text:
        chunks.append(remaining_text)

   

    translated_chunks = []

    for chunk in chunks:

        response = await client.text.translate(
            input=chunk,
            source_language_code="en-IN",
            target_language_code=target_language,
            model="mayura:v1"
        )

        translated_chunk = response.translated_text

        if not translated_chunk:
            raise RuntimeError(
                "Translation from English failed"
            )

        translated_chunks.append(
            translated_chunk
        )

    return "\n\n".join(translated_chunks)



async def transcribe_audio(
    audio_bytes: bytes
) -> tuple[str, str]:

    if not audio_bytes:
        raise ValueError(
            "Audio file is empty"
        )

    audio_file = BytesIO(audio_bytes)

    response = await client.speech_to_text.transcribe(
        file=audio_file,
        model="saaras:v4",
        language_code="unknown"
    )

    transcript = response.transcript
    language_code = response.language_code

    if not transcript:
        raise RuntimeError(
            "Could not transcribe audio"
        )

    if not language_code:
        raise RuntimeError(
            "Could not detect audio language"
        )

    return transcript, language_code



async def synthesize_speech(
    text: str,
    language: str
) -> bytes:

    MAX_CHARS = 2400

    def split_text(text: str) -> list[str]:
        chunks = []
        remaining = text.strip()

        while len(remaining) > MAX_CHARS:

            split_at = remaining.rfind("\n", 0, MAX_CHARS)

            if split_at == -1:
                split_at = remaining.rfind(". ", 0, MAX_CHARS)

            if split_at == -1:
                split_at = remaining.rfind(" ", 0, MAX_CHARS)

            if split_at == -1:
                split_at = MAX_CHARS

            chunk = remaining[:split_at].strip()

            if not chunk:
                chunk = remaining[:MAX_CHARS].strip()
                split_at = MAX_CHARS

            chunks.append(chunk)
            remaining = remaining[split_at:].strip()

        if remaining:
            chunks.append(remaining)

        return chunks

    chunks = split_text(text)

    audio_chunks = []

    for chunk in chunks:

        response = await client.text_to_speech.convert(
            text=chunk,
            language_code=language,
            model="bulbul:v3",
            speaker="shubh"
        )

        audio_base64 = response.audios[0]

        audio_chunks.append(
            base64.b64decode(audio_base64)
        )

    return b"".join(audio_chunks)

