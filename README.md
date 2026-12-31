# Krishi Sahayak – AI-Driven Smart Farming Assistant

An AI-powered, multilingual agricultural advisory platform designed to provide farmers with accessible, reliable, and context-aware farming guidance through conversational AI and Retrieval-Augmented Generation (RAG).

Krishi Sahayak aims to bridge the agricultural knowledge gap by making farming information easier to access through a voice-friendly and multilingual interface, particularly for farmers in rural communities.

---

## Project Overview

Krishi Sahayak is a smart farming assistant that leverages Large Language Models (LLMs), Retrieval-Augmented Generation (RAG), and agricultural knowledge retrieval to deliver relevant farming recommendations.

Instead of relying entirely on the pre-trained knowledge of an LLM, the system retrieves relevant information from a domain-specific agricultural knowledge base before generating responses.

The platform supports multiple crops and provides an interactive conversational experience to help farmers access agricultural information in their preferred language.

### Key Objectives

- Make agricultural knowledge accessible to rural farmers.
- Provide multilingual and conversational agricultural assistance.
- Reduce dependence on generic AI-generated responses through domain-specific retrieval.
- Enable voice-based interaction for improved accessibility.
- Build a scalable AI-driven agricultural advisory platform.

---

## Key Features

### 1. AI-Powered Agricultural Chatbot
- Conversational agricultural assistance.
- Context-aware question answering.
- Domain-specific responses using RAG.
- Retrieval of relevant agricultural information before answer generation.

### 2. Retrieval-Augmented Generation (RAG)
- Agricultural knowledge base construction.
- Document preprocessing and text chunking.
- Vector embeddings for semantic search.
- Similarity-based context retrieval.
- Context-grounded response generation using an LLM.

### 3. Multilingual Support
- Supports multilingual interactions.
- Helps farmers communicate in their preferred language.
- Designed to reduce language barriers in agricultural information access.

### 4. Voice Interaction
- Voice-based input for agricultural queries.
- Speech-to-text integration.
- Text-to-speech response capability.
- Designed with accessibility and ease of use in mind.

### 5. Crop-Specific Agricultural Guidance

The platform covers agricultural information related to:

- Paddy
- Potato
- Mustard
- Jute
- Onion
- Cotton

### 6. Additional Platform Modules
- User authentication and profile management.
- Agricultural schemes and information.
- Agricultural market information module.
- User feedback collection.
- Location-aware functionality with geocoding and location caching.

---
## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| Database Hosting | Neon |
| Vector Database | Pinecone |
| LLM Integration | Groq |
| Embedding Model | all-MiniLM-L6-v2 |
| AI Architecture | Retrieval-Augmented Generation |
| Geocoding | Nominatim |
| API Communication | REST API |
| Version Control | Git, GitHub |

---

## RAG Evaluation

To assess the quality and reliability of the RAG pipeline, a dedicated evaluation framework was developed.

The evaluation process uses a benchmark dataset containing 100 agricultural questions to assess retrieval quality and generated response quality.

**Evaluation tools:** DeepEval.



 If you find this project interesting, consider giving the repository a star!
