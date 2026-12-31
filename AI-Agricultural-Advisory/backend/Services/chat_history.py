def generate_chat_history(messages, max_turns=5):

    recent_messages = messages[-max_turns:]

    history = []

    for message in recent_messages:

        query = message.query
        answer = (message.answer or "").strip()

        if not query or not answer:
            continue

        history.append(f"Farmer: {query}")
        history.append(f"Assistant: {answer}")

    return "\n".join(history)