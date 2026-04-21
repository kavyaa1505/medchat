from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np
from collections import Counter
import os

router = APIRouter()

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")

# Global data storage
train_chatbot_df = None
val_chatbot_df = None
training_df = None

def load_data():
    global train_chatbot_df, val_chatbot_df, training_df
    try:
        train_chatbot_df = pd.read_csv(os.path.join(DATA_DIR, "train_data_chatbot.csv"))
        val_chatbot_df = pd.read_csv(os.path.join(DATA_DIR, "validation_data_chatbot.csv"))
        training_df = pd.read_csv(os.path.join(DATA_DIR, "training.csv"))
        print("Data loaded successfully")
    except Exception as e:
        print(f"Error loading data: {e}")
        # Create mock data for development
        create_mock_data()

def create_mock_data():
    global train_chatbot_df, val_chatbot_df, training_df
    
    # Mock chatbot data
    diseases = ["Fungal infection", "Allergy", "GERD", "Chronic cholestasis", "Drug Reaction",
                "Peptic ulcer disease", "AIDS", "Diabetes", "Gastroenteritis", "Bronchial Asthma",
                "Hypertension", "Migraine", "Cervical spondylosis", "Paralysis (brain hemorrhage)",
                "Jaundice", "Malaria", "Chicken pox", "Dengue", "Typhoid", "Hepatitis A",
                "Hepatitis B", "Hepatitis C", "Hepatitis D", "Hepatitis E", "Heart attack",
                "Varicose veins", "Hypothyroidism", "Hyperthyroidism", "Hypoglycemia", "Osteoarthritis",
                "Arthritis", "Psoriasis", "Impetigo", "Common Cold", "Pneumonia", "Dimorphic hemorrhoids",
                "Acne", "Urinary tract infection", "Peptic ulcer", "Tuberculosis", "Vertigo", 
                "Urinary tract infection", "Alcoholic hepatitis"]
    
    symptoms = ["itching", "skin_rash", "nodal_skin_eruptions", "continuous_sneezing", "shivering",
                "chills", "joint_pain", "stomach_pain", "acidity", "ulcers_on_tongue", "vomiting",
                "burning_micturition", "spotting_urination", "fatigue", "weight_gain", "anxiety",
                "cold_hands_and_feets", "mood_swings", "weight_loss", "restlessness", "lethargy",
                "patches_in_throat", "irregular_sugar_level", "cough", "high_fever", "sunken_eyes",
                "breathlessness", "sweating", "dehydration", "indigestion", "headache", "yellowish_skin",
                "dark_urine", "nausea", "loss_of_appetite", "pain_behind_the_eyes", "back_pain",
                "constipation", "abdominal_pain", "diarrhoea", "mild_fever", "yellow_urine",
                "yellowing_of_eyes", "acute_liver_failure", "fluid_overload", "swelling_of_stomach",
                "swelled_lymph_nodes", "malaise", "blurred_and_distorted_vision", "phlegm",
                "throat_irritation", "redness_of_eyes", "sinus_pressure", "runny_nose", "congestion",
                "chest_pain", "weakness_in_limbs", "fast_heart_rate", "pain_during_bowel_movements",
                "pain_in_anal_region", "bloody_stool", "irritation_in_anus", "neck_pain", "dizziness",
                "cramps", "bruising", "obesity", "swollen_legs", "swollen_blood_vessels", "puffy_face_and_eyes",
                "enlarged_thyroid", "brittle_nails", "swollen_extremeties", "excessive_hunger",
                "extra_marital_contacts", "drying_and_tingling_lips", "slurred_speech", "knee_pain",
                "hip_joint_pain", "muscle_weakness", "stiff_neck", "swelling_joints", "movement_stiffness",
                "spinning_movements", "loss_of_balance", "unsteadiness", "weakness_of_one_body_side",
                "loss_of_smell", "bladder_discomfort", "foul_smell_of_urine", "continuous_feel_of_urine",
                "passage_of_gases", "internal_itching", "toxic_look_(typhos)", "depression",
                "irritability", "muscle_pain", "altered_sensorium", "red_spots_over_body", "belly_pain",
                "abnormal_menstruation", "dischromic_patches", "watering_from_eyes", "increased_appetite",
                "polyuria", "family_history", "mucoid_sputum", "rusty_sputum", "lack_of_concentration",
                "visual_disturbances", "receiving_blood_transfusion", "receiving_unsterile_injections",
                "coma", "stomach_bleeding", "distention_of_abdomen", "history_of_alcohol_consumption",
                "fluid_overload", "blood_in_sputum", "prominent_veins_on_calf", "palpitations",
                "painful_walking", "pus_filled_pimples", "blackheads", "scurring", "skin_peeling",
                "silver_like_dusting", "small_dents_in_nails", "inflammatory_nails", "blister",
                "red_sore_around_nose", "yellow_crust_ooze"]
    
    # Create training data
    np.random.seed(42)
    training_data = []
    for disease in diseases[:43]:
        for _ in range(np.random.randint(50, 200)):
            row = {"prognosis": disease, "medicine": f"Medicine for {disease}"}
            # Randomly assign symptoms
            for symptom in symptoms[:134]:
                row[symptom] = np.random.choice([0, 1], p=[0.7, 0.3])
            training_data.append(row)
    
    training_df = pd.DataFrame(training_data)
    
    # Create chatbot data
    chatbot_data = []
    questions = [
        "What are symptoms of diabetes?",
        "How to treat fungal infection?",
        "What causes migraine?",
        "Is asthma curable?",
        "What medicine for hypertension?",
        "Symptoms of heart attack?",
        "How to prevent malaria?",
        "What is typhoid?",
        "Treatment for arthritis?",
        "Causes of jaundice?"
    ]
    
    for i in range(47603):
        q = np.random.choice(questions)
        disease = np.random.choice(diseases[:43])
        chatbot_data.append({
            "short_question": q,
            "short_answer": f"Answer about {disease}: Information and treatment options available.",
            "tags": ",".join(np.random.choice(diseases[:10], size=np.random.randint(1, 4), replace=False)),
            "label": np.random.choice([1.0, -1.0], p=[0.5, 0.5])
        })
    
    train_chatbot_df = pd.DataFrame(chatbot_data[:47603])
    val_chatbot_df = pd.DataFrame(chatbot_data[:11901])
    
    print("Mock data created")

# Load data on startup
load_data()

@router.get("/overview")
def get_overview():
    if train_chatbot_df is None or val_chatbot_df is None or training_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    total_qa = len(train_chatbot_df) + len(val_chatbot_df)
    total_diseases = training_df["prognosis"].nunique()
    symptom_cols = [col for col in training_df.columns if col not in ["prognosis", "medicine"]]
    total_symptoms = len(symptom_cols)
    
    all_labels = pd.concat([train_chatbot_df["label"], val_chatbot_df["label"]])
    relevant_ratio = (all_labels == 1.0).mean()
    
    # Get top tags
    all_tags = []
    for tags in pd.concat([train_chatbot_df["tags"], val_chatbot_df["tags"]]).dropna():
        all_tags.extend([t.strip() for t in str(tags).split(",")])
    top_tags = [{"tag": tag, "count": count} for tag, count in Counter(all_tags).most_common(10)]
    
    return {
        "total_qa_pairs": total_qa,
        "total_diseases": total_diseases,
        "total_symptoms": total_symptoms,
        "relevant_qa_ratio": round(relevant_ratio, 3),
        "top_tags": top_tags
    }

@router.get("/disease-distribution")
def get_disease_distribution():
    if training_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    distribution = training_df["prognosis"].value_counts().reset_index()
    distribution.columns = ["disease", "count"]
    return distribution.to_dict("records")

@router.get("/symptom-heatmap")
def get_symptom_heatmap():
    if training_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    symptom_cols = [col for col in training_df.columns if col not in ["prognosis", "medicine"]]
    
    # Get top 15 symptoms by frequency
    symptom_counts = training_df[symptom_cols].sum().sort_values(ascending=False)
    top_symptoms = symptom_counts.head(15).index.tolist()
    
    # Get top 15 diseases
    top_diseases = training_df["prognosis"].value_counts().head(15).index.tolist()
    
    # Calculate co-occurrence
    heatmap_data = []
    for symptom in top_symptoms:
        for disease in top_diseases:
            count = training_df[(training_df["prognosis"] == disease) & (training_df[symptom] == 1)].shape[0]
            heatmap_data.append({
                "symptom": symptom,
                "disease": disease,
                "count": int(count)
            })
    
    return {
        "symptoms": top_symptoms,
        "diseases": top_diseases,
        "data": heatmap_data
    }

@router.get("/top-tags")
def get_top_tags():
    if train_chatbot_df is None or val_chatbot_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    all_tags = []
    for tags in pd.concat([train_chatbot_df["tags"], val_chatbot_df["tags"]]).dropna():
        all_tags.extend([t.strip() for t in str(tags).split(",")])
    
    top_tags = [{"tag": tag, "count": count} for tag, count in Counter(all_tags).most_common(30)]
    return top_tags

@router.get("/qa-relevance")
def get_qa_relevance():
    if train_chatbot_df is None or val_chatbot_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    all_labels = pd.concat([train_chatbot_df["label"], val_chatbot_df["label"]])
    relevant = (all_labels == 1.0).sum()
    not_relevant = (all_labels == -1.0).sum()
    
    return [
        {"name": "Relevant", "value": int(relevant), "fill": "#06b6d4"},
        {"name": "Not Relevant", "value": int(not_relevant), "fill": "#8b5cf6"}
    ]

@router.get("/symptom-disease-radar")
def get_symptom_disease_radar():
    if training_df is None:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    symptom_cols = [col for col in training_df.columns if col not in ["prognosis", "medicine"]]
    
    # Get top 10 diseases
    top_diseases = training_df["prognosis"].value_counts().head(10).index.tolist()
    
    # For each disease, get its most common symptoms
    radar_data = []
    for disease in top_diseases:
        disease_data = training_df[training_df["prognosis"] == disease]
        symptom_counts = disease_data[symptom_cols].sum().sort_values(ascending=False)
        top_disease_symptoms = symptom_counts.head(8)
        
        radar_data.append({
            "disease": disease,
            "symptoms": top_disease_symptoms.index.tolist(),
            "values": top_disease_symptoms.values.tolist()
        })
    
    return radar_data
