# link for the setup
    https://github.com/apache/superset/discussions/31444

# 🔁 Step 1: Generate Clean .po File for Hindi
    pybabel init -i superset/translations/messages.pot -d superset/translations -l hi

# 📁 This creates:
    superset/translations/hi/LC_MESSAGES/messages.po
    🔹 This file is initially empty, with just:

# 🔁 Step 2: Auto-Translate .po File to Hindi Using Script
# 🐍 Python Script: translate_po_to_hindi.py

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

# 🔁 Step 3: Compile .po → .mo
    pybabel compile -d superset/translations

# 📁 This creates:
    superset/translations/hi/LC_MESSAGES/messages.mo

# 🔁 Step 4:
# final step  to genereate the message.json file
    cd superset-frontend/ && npm ci
    npm run build-translation



# 🛠 Step 1: Validate .po File Before Compiling
# Use this command:
    msgfmt --check superset/translations/hi/LC_MESSAGES/messages.po

# If there are any placeholder or syntax issues, they’ll be listed.
# If you don't have msgfmt:
    sudo apt install gettext


#  Run msgfmt to find the exact line
Run this command:
    msgfmt -c -v superset/translations/hi/LC_MESSAGES/messages.po

  This will validate the .po file and tell you exactly what’s broken.

# If msgfmt is not installed:
    sudo apt install gettext
    msgfmt -c -v superset/translations/hi/LC_MESSAGES/messages.po