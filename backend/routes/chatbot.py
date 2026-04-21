from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import os
import re

router = APIRouter()

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")

# Global model storage
tfidf_vectorizer = None
tfidf_matrix = None
train_chatbot_df = None

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str
    confidence: float
    tags: List[str]
    related_disease: Optional[str]
    source: str

def load_chatbot_model():
    global tfidf_vectorizer, tfidf_matrix, train_chatbot_df
    
    try:
        train_chatbot_df = pd.read_csv(os.path.join(DATA_DIR, "train_data_chatbot.csv"))
        # Filter only relevant Q&A pairs (label == 1.0)
        relevant_df = train_chatbot_df[train_chatbot_df["label"] == 1.0]
        
        if len(relevant_df) == 0:
            raise ValueError("No relevant Q&A pairs found")
        
        # Initialize and fit TF-IDF vectorizer
        tfidf_vectorizer = TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        
        # Fit on questions
        tfidf_matrix = tfidf_vectorizer.fit_transform(relevant_df["short_question"].fillna(""))
        train_chatbot_df = relevant_df.reset_index(drop=True)
        
        print(f"Chatbot model loaded with {len(train_chatbot_df)} relevant Q&A pairs")
    except Exception as e:
        print(f"Error loading chatbot model: {e}")
        create_mock_chatbot_model()

def create_mock_chatbot_model():
    global tfidf_vectorizer, tfidf_matrix, train_chatbot_df
    
    # Create mock training data
    mock_data = []
    diseases = ["Diabetes", "Hypertension", "Migraine", "Asthma", "Arthritis", 
                "Heart Attack", "Malaria", "Typhoid", "Jaundice", "Tuberculosis"]
    
    questions = [
        "What are symptoms of diabetes?",
        "How to treat hypertension?",
        "What causes migraine headaches?",
        "How to manage asthma?",
        "Treatment for arthritis pain?",
        "Symptoms of heart attack?",
        "Prevention of malaria?",
        "What is typhoid fever?",
        "Causes of jaundice?",
        "Treatment for tuberculosis?",
        "Diabetes management tips?",
        "Blood pressure control?",
        "Headache relief methods?",
        "Asthma triggers to avoid?",
        "Joint pain remedies?"
    ]
    
    answers = [
        "Diabetes symptoms include increased thirst, frequent urination, extreme hunger, and fatigue. Treatment involves insulin, medication, and lifestyle changes.",
        "Hypertension (high blood pressure) can be managed with ACE inhibitors, beta-blockers, and lifestyle modifications like reducing salt intake.",
        "Migraine causes severe headaches often with nausea. Triggers include stress, certain foods, and hormonal changes. Treatment includes triptans and preventive medications.",
        "Asthma is managed with bronchodilators and inhaled corticosteroids. Avoid triggers like dust, pollen, and cold air.",
        "Arthritis treatment includes NSAIDs, physical therapy, and in severe cases, joint replacement surgery.",
        "Heart attack symptoms include chest pain, shortness of breath, and sweating. Immediate medical attention is crucial. Treatment includes aspirin, nitroglycerin, and surgery.",
        "Malaria is prevented by avoiding mosquito bites, using bed nets, and taking prophylactic medications like chloroquine when traveling to endemic areas.",
        "Typhoid fever is caused by Salmonella bacteria. Symptoms include high fever, weakness, and stomach pain. Treated with antibiotics like ciprofloxacin.",
        "Jaundice causes yellowing of skin and eyes due to high bilirubin levels. Causes include hepatitis, gallstones, and liver disease.",
        "Tuberculosis is treated with a combination of antibiotics including isoniazid, rifampicin, and ethambutol for 6-9 months."
    ]
    
    for i in range(500):
        disease = np.random.choice(diseases)
        q_idx = i % len(questions)
        a_idx = i % len(answers)
        mock_data.append({
            "short_question": questions[q_idx],
            "short_answer": answers[a_idx],
            "tags": f"{disease},symptoms,treatment",
            "label": 1.0
        })
    
    train_chatbot_df = pd.DataFrame(mock_data)
    
    tfidf_vectorizer = TfidfVectorizer(
        max_features=5000,
        stop_words='english',
        ngram_range=(1, 2)
    )
    
    tfidf_matrix = tfidf_vectorizer.fit_transform(train_chatbot_df["short_question"])
    print("Mock chatbot model created")

# Load model on startup
load_chatbot_model()

@router.post("/ask", response_model=ChatResponse)
def ask_chatbot(request: ChatRequest):
    global tfidf_vectorizer, tfidf_matrix, train_chatbot_df
    
    if tfidf_vectorizer is None or tfidf_matrix is None or train_chatbot_df is None:
        raise HTTPException(status_code=500, detail="Chatbot model not loaded")
    
    try:
        # Transform input question
        input_vector = tfidf_vectorizer.transform([request.question])
        
        # Calculate cosine similarity
        similarities = cosine_similarity(input_vector, tfidf_matrix).flatten()
        
        # Get top match
        top_idx = np.argmax(similarities)
        confidence = float(similarities[top_idx])
        
        # Get answer
        answer = train_chatbot_df.iloc[top_idx]["short_answer"]
        tags_str = train_chatbot_df.iloc[top_idx]["tags"]
        tags = [t.strip() for t in str(tags_str).split(",")] if pd.notna(tags_str) else []
        
        # Determine related disease
        related_disease = None
        for tag in tags:
            if tag in ["Diabetes", "Hypertension", "Migraine", "Asthma", "Arthritis",
                      "Heart Attack", "Malaria", "Typhoid", "Jaundice", "Tuberculosis",
                      "Fungal infection", "Allergy", "GERD", "Chronic cholestasis",
                      "Drug Reaction", "Peptic ulcer disease", "AIDS", "Gastroenteritis",
                      "Bronchial Asthma", "Cervical spondylosis", "Paralysis", "Dengue",
                      "Hepatitis A", "Hepatitis B", "Hepatitis C", "Hepatitis D", "Hepatitis E",
                      "Varicose veins", "Hypothyroidism", "Hyperthyroidism", "Hypoglycemia",
                      "Osteoarthritis", "Psoriasis", "Impetigo"]:
                related_disease = tag
                break
        
        # Boost confidence for exact matches
        question_lower = request.question.lower()
        for idx, row in train_chatbot_df.iterrows():
            if row["short_question"].lower() in question_lower or question_lower in row["short_question"].lower():
                confidence = min(1.0, confidence + 0.1)
                break
        
        return ChatResponse(
            answer=answer,
            confidence=round(confidence, 2),
            tags=tags[:5],
            related_disease=related_disease,
            source="qa_dataset"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chatbot error: {str(e)}")

@router.get("/sample-questions")
def get_sample_questions():
    if train_chatbot_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    # Return 5 random sample questions
    samples = train_chatbot_df.sample(n=min(5, len(train_chatbot_df)))["short_question"].tolist()
    return {"questions": samples}
