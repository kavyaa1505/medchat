from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import pandas as pd
import numpy as np
import os

router = APIRouter()

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")

# Global data storage
training_df = None
symptom_columns = []

def load_symptom_data():
    global training_df, symptom_columns
    
    try:
        training_df = pd.read_csv(os.path.join(DATA_DIR, "training.csv"))
        # Get symptom columns (all except prognosis and medicine)
        symptom_columns = [col for col in training_df.columns if col not in ["prognosis", "medicine"]]
        print(f"Symptom data loaded with {len(symptom_columns)} symptoms")
    except Exception as e:
        print(f"Error loading symptom data: {e}")
        create_mock_symptom_data()

def create_mock_symptom_data():
    global training_df, symptom_columns
    
    symptoms = [
        "itching", "skin_rash", "nodal_skin_eruptions", "continuous_sneezing", "shivering",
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
        "blood_in_sputum", "prominent_veins_on_calf", "palpitations",
        "painful_walking", "pus_filled_pimples", "blackheads", "scurring", "skin_peeling",
        "silver_like_dusting", "small_dents_in_nails", "inflammatory_nails", "blister",
        "red_sore_around_nose", "yellow_crust_ooze"
    ]
    
    diseases = ["Fungal infection", "Allergy", "GERD", "Chronic cholestasis", "Drug Reaction",
                "Peptic ulcer disease", "AIDS", "Diabetes", "Gastroenteritis", "Bronchial Asthma",
                "Hypertension", "Migraine", "Cervical spondylosis", "Paralysis (brain hemorrhage)",
                "Jaundice", "Malaria", "Chicken pox", "Dengue", "Typhoid", "Hepatitis A",
                "Hepatitis B", "Hepatitis C", "Hepatitis D", "Hepatitis E", "Heart attack",
                "Varicose veins", "Hypothyroidism", "Hyperthyroidism", "Hypoglycemia", "Osteoarthritis",
                "Arthritis", "Psoriasis", "Impetigo", "Common Cold", "Pneumonia", "Dimorphic hemorrhoids",
                "Acne", "Urinary tract infection", "Alcoholic hepatitis", "Tuberculosis", "Vertigo", 
                "Urinary tract infection", "Hyperthyroidism"]
    
    medicines = {
        "Fungal infection": "Topical antifungals, Oral antifungals",
        "Allergy": "Antihistamines, Decongestants",
        "GERD": "Proton pump inhibitors, H2 blockers",
        "Chronic cholestasis": "Ursodeoxycholic acid, Cholestyramine",
        "Drug Reaction": "Corticosteroids, Antihistamines",
        "Peptic ulcer disease": "Proton pump inhibitors, Antibiotics for H. pylori",
        "AIDS": "Antiretroviral therapy (ART)",
        "Diabetes": "Insulin, Metformin, Sulfonylureas",
        "Gastroenteritis": "Oral rehydration, Antibiotics if bacterial",
        "Bronchial Asthma": "Bronchodilators, Inhaled corticosteroids",
        "Hypertension": "ACE inhibitors, Beta-blockers, Diuretics",
        "Migraine": "Triptans, NSAIDs, Preventive medications",
        "Cervical spondylosis": "NSAIDs, Muscle relaxants, Physical therapy",
        "Paralysis (brain hemorrhage)": "Emergency surgery, Rehabilitation",
        "Jaundice": "Treat underlying cause, Phototherapy for newborns",
        "Malaria": "Chloroquine, Artemisinin-based combination therapy",
        "Chicken pox": "Antiviral medications, Calamine lotion",
        "Dengue": "Supportive care, Fluid replacement",
        "Typhoid": "Ciprofloxacin, Azithromycin",
        "Hepatitis A": "Supportive care, Rest and hydration",
        "Hepatitis B": "Antiviral medications, Interferon",
        "Hepatitis C": "Direct-acting antivirals",
        "Hepatitis D": "Interferon alpha",
        "Hepatitis E": "Supportive care",
        "Heart attack": "Aspirin, Nitroglycerin, Thrombolytics, Surgery",
        "Varicose veins": "Compression stockings, Sclerotherapy, Surgery",
        "Hypothyroidism": "Levothyroxine",
        "Hyperthyroidism": "Methimazole, Radioactive iodine, Surgery",
        "Hypoglycemia": "Glucose tablets, Glucagon injection",
        "Osteoarthritis": "NSAIDs, Physical therapy, Joint replacement",
        "Arthritis": "NSAIDs, DMARDs, Corticosteroids",
        "Psoriasis": "Topical corticosteroids, Phototherapy, Biologics",
        "Impetigo": "Topical or oral antibiotics",
        "Common Cold": "Rest, fluids, decongestants",
        "Pneumonia": "Antibiotics, Antivirals, Oxygen therapy",
        "Dimorphic hemorrhoids": "Dietary fiber, Topical treatments, Surgery",
        "Acne": "Benzoyl peroxide, Retinoids, Antibiotics",
        "Urinary tract infection": "Antibiotics, Increased fluid intake",
        "Alcoholic hepatitis": "Corticosteroids, Nutritional support, Abstinence",
        "Tuberculosis": "Isoniazid, Rifampicin, Ethambutol, Pyrazinamide",
        "Vertigo": "Vestibular suppressants, Antihistamines"
    }
    
    np.random.seed(42)
    training_data = []
    for disease in diseases[:43]:
        for _ in range(np.random.randint(50, 200)):
            row = {"prognosis": disease, "medicine": medicines.get(disease, "Consult doctor")}
            for symptom in symptoms[:134]:
                row[symptom] = np.random.choice([0, 1], p=[0.7, 0.3])
            training_data.append(row)
    
    training_df = pd.DataFrame(training_data)
    symptom_columns = symptoms[:134]
    print("Mock symptom data created")

# Load data on startup
load_symptom_data()

class SymptomRequest(BaseModel):
    symptoms: List[str]

class Prediction(BaseModel):
    disease: str
    match_score: float
    medicine: str
    matched_symptoms: List[str]

class SymptomResponse(BaseModel):
    predictions: List[Prediction]

@router.post("/predict", response_model=SymptomResponse)
def predict_disease(request: SymptomRequest):
    global training_df, symptom_columns
    
    if training_df is None:
        raise HTTPException(status_code=500, detail="Training data not loaded")
    
    if not request.symptoms:
        raise HTTPException(status_code=400, detail="No symptoms provided")
    
    # Validate symptoms
    valid_symptoms = [s for s in request.symptoms if s in symptom_columns]
    if not valid_symptoms:
        raise HTTPException(status_code=400, detail="No valid symptoms found")
    
    # Calculate match scores for each disease
    disease_scores = {}
    disease_matched_symptoms = {}
    
    for disease in training_df["prognosis"].unique():
        disease_data = training_df[training_df["prognosis"] == disease]
        
        # Calculate how many samples have the given symptoms
        symptom_matches = 0
        matched_symptoms = []
        
        for symptom in valid_symptoms:
            symptom_present = (disease_data[symptom] == 1).sum()
            total_samples = len(disease_data)
            if symptom_present > 0:
                symptom_matches += symptom_present / total_samples
                matched_symptoms.append(symptom)
        
        # Calculate match score
        match_score = symptom_matches / len(valid_symptoms)
        
        disease_scores[disease] = match_score
        disease_matched_symptoms[disease] = matched_symptoms
    
    # Get top 3 diseases
    top_diseases = sorted(disease_scores.items(), key=lambda x: x[1], reverse=True)[:3]
    
    predictions = []
    for disease, score in top_diseases:
        medicine = training_df[training_df["prognosis"] == disease]["medicine"].iloc[0]
        predictions.append(Prediction(
            disease=disease,
            match_score=round(score, 2),
            medicine=medicine,
            matched_symptoms=disease_matched_symptoms[disease]
        ))
    
    return SymptomResponse(predictions=predictions)

@router.get("/list")
def get_all_symptoms():
    if not symptom_columns:
        raise HTTPException(status_code=500, detail="Symptom data not loaded")
    
    # Group symptoms by category based on naming patterns
    categories = {
        "neurological": ["headache", "migraine", "dizziness", "vertigo", "slurred_speech", 
                        "altered_sensorium", "coma", "spinning_movements", "loss_of_balance",
                        "unsteadiness", "weakness_of_one_body_side", "loss_of_smell"],
        "gastrointestinal": ["stomach_pain", "acidity", "ulcers_on_tongue", "vomiting",
                            "indigestion", "constipation", "abdominal_pain", "diarrhoea",
                            "nausea", "loss_of_appetite", "stomach_bleeding", "distention_of_abdomen",
                            "belly_pain", "passage_of_gases", "internal_itching"],
        "dermatological": ["itching", "skin_rash", "nodal_skin_eruptions", "yellowish_skin",
                          "bruising", "dischromic_patches", "skin_peeling", "silver_like_dusting",
                          "small_dents_in_nails", "inflammatory_nails", "blister", "pus_filled_pimples",
                          "blackheads", "scurring", "red_sore_around_nose", "yellow_crust_ooze"],
        "respiratory": ["continuous_sneezing", "cough", "breathlessness", "phlegm", "throat_irritation",
                       "redness_of_eyes", "sinus_pressure", "runny_nose", "congestion", "patches_in_throat",
                       "mucoid_sputum", "rusty_sputum", "blood_in_sputum"],
        "cardiovascular": ["chest_pain", "fast_heart_rate", "palpitations", "swollen_blood_vessels",
                          "prominent_veins_on_calf"],
        "musculoskeletal": ["joint_pain", "back_pain", "neck_pain", "knee_pain", "hip_joint_pain",
                           "muscle_weakness", "stiff_neck", "swelling_joints", "movement_stiffness",
                           "muscle_pain", "cramps", "painful_walking", "weakness_in_limbs"],
        "urinary_reproductive": ["burning_micturition", "spotting_urination", "dark_urine", "yellow_urine",
                                 "bladder_discomfort", "foul_smell_of_urine", "continuous_feel_of_urine",
                                 "abnormal_menstruation"],
        "general": ["fatigue", "weight_gain", "anxiety", "cold_hands_and_feets", "mood_swings",
                   "weight_loss", "restlessness", "lethargy", "high_fever", "sunken_eyes",
                   "sweating", "dehydration", "mild_fever", "malaise", "depression", "irritability",
                   "increased_appetite", "polyuria", "family_history", "lack_of_concentration",
                   "visual_disturbances", "history_of_alcohol_consumption", "obesity",
                   "swollen_legs", "puffy_face_and_eyes", "swollen_extremeties", "excessive_hunger",
                   "brittle_nails", "enlarged_thyroid"]
    }
    
    grouped_symptoms = {}
    for category, keywords in categories.items():
        grouped_symptoms[category] = []
        for symptom in symptom_columns:
            if any(keyword in symptom.lower() for keyword in keywords):
                grouped_symptoms[category].append(symptom)
    
    # Add uncategorized symptoms to general
    all_categorized = set()
    for syms in grouped_symptoms.values():
        all_categorized.update(syms)
    
    for symptom in symptom_columns:
        if symptom not in all_categorized:
            grouped_symptoms["general"].append(symptom)
    
    return {
        "symptoms": symptom_columns,
        "grouped": grouped_symptoms,
        "total": len(symptom_columns)
    }

@router.get("/diseases")
def get_all_diseases():
    if training_df is None:
        raise HTTPException(status_code=500, detail="Training data not loaded")
    
    diseases = training_df["prognosis"].unique().tolist()
    return {"diseases": diseases, "total": len(diseases)}
