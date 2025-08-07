from googletrans import Translator
import polib

INPUT_FILE = 'messages.po'  # Your English-only .po file
OUTPUT_FILE = 'messages.hi.po'  # Translated output .po file

translator = Translator()

# Load the PO file
po = polib.pofile(INPUT_FILE)

# Translate each entry
for entry in po:
    if entry.msgstr.strip() == "" and entry.msgid.strip() != "":
        try:
            translated = translator.translate(entry.msgid, src='en', dest='hi')
            entry.msgstr = translated.text
            print(f"✔️  {entry.msgid} → {translated.text}")
        except Exception as e:
            print(f"⚠️ Error translating '{entry.msgid}': {e}")

# Save translated PO file
po.save(OUTPUT_FILE)
print(f"\n✅ Translated .po file saved as: {OUTPUT_FILE}")
