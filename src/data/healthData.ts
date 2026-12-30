export interface DiseaseInfo {
  id: string;
  name: string;
  category: string;
  summary: string;
  explanation: string;
  causes: string[];
  symptoms: string[];
  warningSigns: string[];
  complications: string[];
  treatments: string[];
  homeCare: string[];
  prevention: string[];
  whenToDoctor: string[];
  diet: {
    eat: string[];
    avoid: string[];
    tips: string[];
  };
  severity: 'Mild' | 'Moderate' | 'Serious' | 'Critical';
}

export interface PainCondition {
  id: string;
  title: string;
  category: string;
  icon: string;
  description: string;
  possibleCauses: string[];
  questions: string[];
  severityCheck: string;
  homeCare: string[];
  whenToEmergency: string[];
}

export interface MedicineInfo {
  id: string;
  genericName: string;
  brandNames: string[];
  category: string;
  uses: string;
  forms: string[];
  sideEffects: string[];
  warnings: string[];
  interactions: string[];
  avoidFor: string[];
  specialWarnings: {
    children: string;
    pregnancy: string;
    elderly: string;
    kidneyLiver: string;
  };
}

export const DISEASE_CATEGORIES = [
  "Heart Diseases",
  "Brain & Neurological Diseases",
  "Stomach & Digestive Problems",
  "Kidney Diseases",
  "Liver Diseases",
  "Skin Diseases",
  "Eye Diseases",
  "Ear, Nose & Throat Problems",
  "Respiratory Diseases",
  "Blood Diseases",
  "Bone & Joint Problems",
  "Dental Problems",
  "Infectious Diseases",
  "Diabetes & Hormonal Problems",
  "Women's Health",
  "Children's Health",
  "Mental Health",
  "Common Fever & Infections",
  "Minor Everyday Health Problems"
];

export const DISEASES_DATABASE: DiseaseInfo[] = [
  {
    id: "hypertension",
    name: "Hypertension (High Blood Pressure)",
    category: "Heart Diseases",
    summary: "A common condition in which the long-term force of the blood against your artery walls is high enough that it may eventually cause health problems.",
    explanation: "Blood pressure is determined both by the amount of blood your heart pumps and the amount of resistance to blood flow in your arteries. The more blood your heart pumps and the narrower your arteries, the higher your blood pressure.",
    causes: [
      "Genetics and family history",
      "High sodium (salt) diet",
      "Lack of physical activity",
      "Obesity and excess weight",
      "Chronic stress and alcohol consumption"
    ],
    symptoms: [
      "Often no symptoms ('silent killer')",
      "Early morning headaches",
      "Nosebleeds in severe cases",
      "Fatigue or confusion",
      "Vision changes"
    ],
    warningSigns: [
      "Severe chest pain",
      "Severe headache with confusion",
      "Shortness of breath",
      "Irregular heartbeat"
    ],
    complications: [
      "Heart attack or stroke",
      "Aneurysm",
      "Heart failure",
      "Kidney damage",
      "Metabolic syndrome"
    ],
    treatments: [
      "Lifestyle modifications (diet, exercise)",
      "ACE inhibitors or ARBs",
      "Calcium channel blockers",
      "Diuretics (water pills)",
      "Regular blood pressure monitoring"
    ],
    homeCare: [
      "Reduce sodium intake to under 2,300mg daily",
      "Maintain a healthy weight (BMI 18.5–24.9)",
      "Engage in 30 minutes of aerobic exercise daily",
      "Limit alcohol and quit smoking",
      "Practice stress-reduction techniques (meditation, yoga)"
    ],
    prevention: [
      "Eat a diet rich in fruits, vegetables, and low-fat dairy (DASH diet)",
      "Reduce salt intake",
      "Stay physically active",
      "Maintain healthy weight"
    ],
    whenToDoctor: [
      "If blood pressure readings consistently exceed 130/80 mmHg",
      "If experiencing frequent headaches or dizziness",
      "Immediately if blood pressure exceeds 180/120 mmHg (hypertensive crisis)"
    ],
    diet: {
      eat: ["Leafy greens", "Berries", "Oats", "Bananas", "Garlic", "Beetroot juice", "Low-fat yogurt"],
      avoid: ["Processed meats", "Canned soups", "Salty snacks", "Excess alcohol", "Sugary sodas"],
      tips: ["Focus on potassium-rich foods to help counter sodium effects.", "Read nutrition labels carefully for hidden sodium."]
    },
    severity: "Moderate"
  },
  {
    id: "migraine",
    name: "Migraine Headache",
    category: "Brain & Neurological Diseases",
    summary: "A neurological condition characterized by intense, debilitating headaches often accompanied by nausea, vomiting, and sensitivity to light and sound.",
    explanation: "Migraines are thought to involve abnormal brain activity that temporarily affects nerve signals, chemicals, and blood vessels in the brain.",
    causes: [
      "Genetic predisposition",
      "Hormonal fluctuations (estrogen changes)",
      "Stress and anxiety",
      "Sensory triggers (bright lights, loud sounds)",
      "Certain foods (aged cheese, caffeine withdrawal, alcohol)"
    ],
    symptoms: [
      "Throbbing or pulsing pain, usually on one side of the head",
      "Nausea and vomiting",
      "Extreme sensitivity to light (photophobia) and sound (phonophobia)",
      "Visual aura (flashing lights, blind spots) in some individuals"
    ],
    warningSigns: [
      "Sudden, severe 'thunderclap' headache",
      "Headache accompanied by fever, stiff neck, or confusion",
      "Numbness or weakness on one side of the body"
    ],
    complications: [
      "Chronic migraine frequency",
      "Status migrainosus (debilitating attack lasting >72 hours)",
      "Depression and anxiety due to chronic pain"
    ],
    treatments: [
      "Over-the-counter pain relievers (ibuprofen, naproxen)",
      "Triptans (prescription migraine-specific medications)",
      "Anti-nausea medications",
      "Preventive medications (beta-blockers, anti-seizure drugs)"
    ],
    homeCare: [
      "Rest in a quiet, dark room",
      "Apply a cold compress or ice pack to the forehead or neck",
      "Stay hydrated with water or electrolyte drinks",
      "Gently massage temples"
    ],
    prevention: [
      "Identify and avoid personal migraine triggers",
      "Maintain consistent sleep and meal schedules",
      "Manage stress levels",
      "Stay well-hydrated"
    ],
    whenToDoctor: [
      "If headaches are frequent (more than twice a week) or disabling",
      "If over-the-counter medications fail to provide relief",
      "If you experience a sudden, unusually severe headache"
    ],
    diet: {
      eat: ["Water and herbal teas", "Fresh vegetables", "Lean proteins", "Whole grains"],
      avoid: ["Aged cheeses", "Monosodium glutamate (MSG)", "Artificial sweeteners", "Red wine and alcohol", "Excess caffeine"],
      tips: ["Do not skip meals, as low blood sugar can trigger migraines.", "Keep a food diary to track potential triggers."]
    },
    severity: "Moderate"
  },
  {
    id: "gastritis",
    name: "Gastritis & Acid Reflux (GERD)",
    category: "Stomach & Digestive Problems",
    summary: "Inflammation of the stomach lining or chronic reflux of stomach acid into the esophagus, causing burning pain, indigestion, and discomfort.",
    explanation: "Gastritis can occur suddenly (acute) or gradually (chronic). It is often caused by H. pylori bacterial infection or regular use of pain relievers.",
    causes: [
      "Helicobacter pylori (H. pylori) bacterial infection",
      "Frequent use of NSAIDs (ibuprofen, aspirin)",
      "Excessive alcohol use",
      "High stress and irregular eating habits",
      "Spicy or acidic foods"
    ],
    symptoms: [
      "Burning pain in the upper abdomen (heartburn)",
      "Nausea and recurrent upset stomach",
      "Bloating and feeling overly full after small meals",
      "Belching and acid regurgitation"
    ],
    warningSigns: [
      "Black, tarry stools or vomiting blood",
      "Difficulty or pain when swallowing",
      "Unexplained weight loss",
      "Severe, persistent abdominal pain"
    ],
    complications: [
      "Stomach ulcers",
      "Stomach bleeding",
      "Increased risk of stomach polyps or cancer",
      "Esophagitis or Barrett's esophagus"
    ],
    treatments: [
      "Antacids for quick symptom relief",
      "H2 blockers (famotidine)",
      "Proton pump inhibitors (omeprazole, pantoprazole)",
      "Antibiotics to clear H. pylori infection"
    ],
    homeCare: [
      "Eat smaller, more frequent meals",
      "Avoid lying down within 3 hours of eating",
      "Elevate the head of your bed 6 inches",
      "Avoid trigger foods (citrus, tomato, spicy dishes, coffee)"
    ],
    prevention: [
      "Practice good food hygiene to prevent H. pylori",
      "Limit NSAID painkiller usage",
      "Manage stress levels effectively"
    ],
    whenToDoctor: [
      "If indigestion lasts longer than two weeks",
      "If you experience vomiting blood or black stools",
      "If swallowing becomes painful or difficult"
    ],
    diet: {
      eat: ["Oatmeal", "Bananas", "Non-citrus fruits", "Lean chicken and fish", "Steamed vegetables", "Ginger tea"],
      avoid: ["Citrus fruits and juices", "Tomatoes and tomato sauces", "Spicy foods", "Coffee and alcohol", "Fried and fatty foods"],
      tips: ["Chew food slowly and thoroughly.", "Drink warm water rather than ice-cold beverages with meals."]
    },
    severity: "Mild"
  },
  {
    id: "asthma",
    name: "Bronchial Asthma",
    category: "Respiratory Diseases",
    summary: "A chronic respiratory condition in which your airways narrow and swell and may produce extra mucus, causing breathing difficulty.",
    explanation: "Asthma triggers cause inflammation and bronchospasm in the bronchial tubes, obstructing airflow and making breathing labored.",
    causes: [
      "Genetic and family history of allergies",
      "Environmental allergens (pollen, dust mites, mold)",
      "Air pollution and tobacco smoke",
      "Respiratory infections (colds, flu)",
      "Physical exertion (exercise-induced asthma)"
    ],
    symptoms: [
      "Shortness of breath",
      "Chest tightness or pain",
      "Wheezing sound when exhaling",
      "Coughing attacks, especially at night or early morning"
    ],
    warningSigns: [
      "Severe difficulty breathing or gasping for air",
      "Blue lips or fingernails (cyanosis)",
      "Inability to speak in full sentences due to breathlessness",
      "No improvement after using rescue inhaler"
    ],
    complications: [
      "Severe asthma attacks requiring hospitalization",
      "Permanent narrowing of bronchial tubes (airway remodeling)",
      "Sleep deprivation and chronic fatigue"
    ],
    treatments: [
      "Short-acting bronchodilator inhalers (rescue inhalers like albuterol)",
      "Long-term controller medications (inhaled corticosteroids)",
      "Leukotriene modifiers",
      "Biologic therapies for severe allergic asthma"
    ],
    homeCare: [
      "Avoid known environmental triggers and allergens",
      "Use air purifiers with HEPA filters indoors",
      "Keep living areas free of dust and pet dander",
      "Follow your prescribed asthma action plan"
    ],
    prevention: [
      "Get vaccinated annually against flu and pneumonia",
      "Avoid tobacco smoke and pollution",
      "Take daily controller medications as prescribed"
    ],
    whenToDoctor: [
      "If you need your rescue inhaler more than twice a week",
      "If breathing symptoms disrupt sleep or daily activities",
      "Immediately during an acute asthma attack that does not respond to rescue medication"
    ],
    diet: {
      eat: ["Apples and citrus fruits (rich in vitamin C)", "Carrots and leafy greens (antioxidants)", "Omega-3 rich fish (salmon)", "Ginger and turmeric"],
      avoid: ["Processed foods with sulfites", "Excess dairy if it thickens mucus", "Foods containing artificial preservatives"],
      tips: ["Maintain a healthy weight to reduce pressure on the diaphragm and lungs."]
    },
    severity: "Moderate"
  },
  {
    id: "type2_diabetes",
    name: "Type 2 Diabetes Mellitus",
    category: "Diabetes & Hormonal Problems",
    summary: "A chronic condition that affects the way your body processes blood sugar (glucose), leading to elevated blood glucose levels.",
    explanation: "In type 2 diabetes, your body either resists the effects of insulin — a hormone that regulates the movement of sugar into your cells — or doesn't produce enough insulin to maintain normal glucose levels.",
    causes: [
      "Being overweight or obese",
      "Physical inactivity and sedentary lifestyle",
      "Genetics and family history",
      "Insulin resistance",
      "Age (risk increases after age 45)"
    ],
    symptoms: [
      "Increased thirst and frequent urination",
      "Increased hunger and fatigue",
      "Blurred vision",
      "Slow-healing sores or frequent infections",
      "Numbness or tingling in hands or feet"
    ],
    warningSigns: [
      "Very high blood sugar (>300 mg/dL)",
      "Confusion, dizziness, or fruity-smelling breath",
      "Severe abdominal pain and vomiting (diabetic ketoacidosis risk)"
    ],
    complications: [
      "Cardiovascular disease and stroke",
      "Nerve damage (neuropathy)",
      "Kidney damage (nephropathy) and dialysis requirement",
      "Vision loss and diabetic retinopathy",
      "Foot ulcers and amputation risk"
    ],
    treatments: [
      "Lifestyle management (diet and regular exercise)",
      "Oral medications (metformin, sulfonylureas)",
      "Injectable medications (GLP-1 receptor agonists)",
      "Insulin therapy when necessary",
      "Routine blood glucose self-monitoring"
    ],
    homeCare: [
      "Check blood glucose levels regularly as advised",
      "Inspect feet daily for cuts, blisters, or sores",
      "Stay physically active with 150+ minutes of exercise weekly",
      "Drink plenty of water and avoid sugary beverages"
    ],
    prevention: [
      "Lose 5-7% of body weight if overweight",
      "Eat a fiber-rich, balanced diet with whole grains",
      "Exercise regularly",
      "Quit smoking"
    ],
    whenToDoctor: [
      "If fasting blood glucose consistently exceeds 126 mg/dL",
      "If experiencing persistent numbness or tingling in extremities",
      "If any skin wound or foot ulcer fails to heal quickly"
    ],
    diet: {
      eat: ["Non-starchy vegetables (broccoli, spinach)", "Whole grains (quinoa, brown rice)", "Legumes and beans", "Lean proteins", "Healthy fats (avocado, nuts)"],
      avoid: ["Sugary drinks and sodas", "White bread and pastries", "Processed snacks", "Sugary desserts", "High-fat fried foods"],
      tips: ["Pair carbohydrates with protein or healthy fat to slow glucose absorption.", "Monitor portion sizes carefully."]
    },
    severity: "Serious"
  },
  {
    id: "common_cold",
    name: "Common Cold & Viral Rhinitis",
    category: "Common Fever & Infections",
    summary: "A viral infectious disease of the upper respiratory tract that primarily affects the nose, throat, sinuses, and larynx.",
    explanation: "Caused by over 200 different viruses (most commonly rhinoviruses), the common cold spreads through airborne droplets or direct contact with infected surfaces.",
    causes: [
      "Rhinoviruses, coronaviruses, and adenoviruses",
      "Direct contact with infected individuals",
      "Touching contaminated surfaces and then touching face",
      "Weakened immune system or cold weather exposure"
    ],
    symptoms: [
      "Runny or stuffy nose",
      "Scratchy or sore throat",
      "Cough and mild body aches",
      "Low-grade fever and sneezing",
      "General fatigue"
    ],
    warningSigns: [
      "High fever lasting more than 3 days",
      "Severe sinus pain or difficulty breathing",
      "Symptoms lasting longer than 10-14 days without improvement"
    ],
    complications: [
      "Secondary bacterial sinus infection",
      "Ear infection (otitis media)",
      "Bronchitis or exacerbation of asthma"
    ],
    treatments: [
      "Over-the-counter cold and flu relief medicines",
      "Decongestant nasal sprays (use max 3-5 days)",
      "Pain relievers (acetaminophen or ibuprofen)",
      "Throat lozenges"
    ],
    homeCare: [
      "Get plenty of rest and sleep",
      "Drink warm fluids (water, chicken soup, herbal tea)",
      "Gargle with warm salt water for sore throat",
      "Use a room humidifier to ease congestion"
    ],
    prevention: [
      "Wash hands frequently with soap and water for 20 seconds",
      "Avoid close contact with sick individuals",
      "Disinfect commonly touched surfaces"
    ],
    whenToDoctor: [
      "If fever exceeds 103°F (39.4°C)",
      "If breathing becomes difficult or wheezing occurs",
      "If symptoms worsen after initial improvement"
    ],
    diet: {
      eat: ["Warm chicken soup", "Citrus fruits (oranges, lemons)", "Ginger and garlic", "Honey in warm water", "Yogurt with probiotics"],
      avoid: ["Dairy if it thickens mucus for you", "Alcohol and caffeine which can dehydrate", "Processed junk food"],
      tips: ["Stay well-hydrated to thin mucus secretions."]
    },
    severity: "Mild"
  },
  {
    id: "osteoarthritis",
    name: "Osteoarthritis (Joint Degeneration)",
    category: "Bone & Joint Problems",
    summary: "The most common form of arthritis, affecting millions worldwide. It occurs when the protective cartilage that cushions the ends of your bones wears down over time.",
    explanation: "Although osteoarthritis can damage any joint, the disorder most commonly affects joints in your hands, knees, hips, and spine.",
    causes: [
      "Joint wear and tear over aging",
      "Joint injury or previous trauma",
      "Obesity placing excess weight on weight-bearing joints",
      "Genetics and family history of joint degradation",
      "Repetitive stress from certain occupations or sports"
    ],
    symptoms: [
      "Joint pain during or after movement",
      "Joint stiffness upon awakening or after inactivity",
      "Tenderness when applying light pressure",
      "Loss of flexibility and range of motion",
      "Grating sensation or bone spurs"
    ],
    warningSigns: [
      "Sudden inability to bear weight on a joint",
      "Severe swelling, redness, and heat around the joint (possible infection or gout)",
      "Joint deformity"
    ],
    complications: [
      "Chronic pain affecting mobility and quality of life",
      "Falls and related fractures",
      "Depression and anxiety due to chronic discomfort"
    ],
    treatments: [
      "Analgesics (acetaminophen, NSAIDs)",
      "Physical therapy and muscle strengthening exercises",
      "Corticosteroid joint injections",
      "Hyaluronic acid injections",
      "Joint replacement surgery in advanced cases"
    ],
    homeCare: [
      "Apply ice packs to reduce inflammation or warm packs to loosen stiffness",
      "Maintain a healthy weight to reduce joint load",
      "Engage in low-impact exercises (swimming, cycling, walking)",
      "Use assistive devices (canes, knee braces) when needed"
    ],
    prevention: [
      "Maintain a healthy body weight",
      "Exercise regularly to strengthen muscles supporting joints",
      "Protect joints from injury during sports and labor"
    ],
    whenToDoctor: [
      "If joint pain and stiffness persist for weeks",
      "If joint swelling, redness, or locking occurs",
      "If mobility is significantly restricted"
    ],
    diet: {
      eat: ["Fatty fish (salmon, mackerel for omega-3s)", "Walnuts and chia seeds", "Berries and citrus fruits", "Leafy green vegetables", "Extra virgin olive oil"],
      avoid: ["Processed sugars and refined carbs", "Excessive red meat", "Fried and fast foods", "Foods high in omega-6 fatty acids"],
      tips: ["Include anti-inflammatory spices like turmeric and ginger in your cooking."]
    },
    severity: "Moderate"
  },
  {
    id: "major_depression",
    name: "Major Depressive Disorder",
    category: "Mental Health",
    summary: "A common and serious medical illness that negatively affects how you feel, the way you think, and how you act, causing persistent feelings of sadness and loss of interest.",
    explanation: "Depression causes feelings of sadness and/or a loss of interest in activities you once enjoyed. It can lead to a variety of emotional and physical problems and can decrease your ability to function at work and at home.",
    causes: [
      "Brain chemistry and neurotransmitter imbalance",
      "Hormonal changes",
      "Genetics and family history of mood disorders",
      "Traumatizing or stressful life events",
      "Chronic medical conditions and pain"
    ],
    symptoms: [
      "Persistent sad, anxious, or 'empty' mood",
      "Loss of interest or pleasure in hobbies and activities",
      "Decreased energy or fatigue",
      "Difficulty sleeping or sleeping too much",
      "Difficulty concentrating, remembering, or making decisions",
      "Feelings of worthlessness or excessive guilt"
    ],
    warningSigns: [
      "Expressing thoughts of death or suicide",
      "Self-harm or giving away prized possessions",
      "Severe social withdrawal"
    ],
    complications: [
      "Substance abuse",
      "Relationship difficulties and social isolation",
      "Anxiety disorders",
      "Suicidal ideation or attempts"
    ],
    treatments: [
      "Psychotherapy (Cognitive Behavioral Therapy - CBT)",
      "Antidepressant medications (SSRIs, SNRIs)",
      "Lifestyle modifications (exercise, sleep hygiene)",
      "Support groups and mindfulness practices"
    ],
    homeCare: [
      "Establish a daily routine and get regular sleep",
      "Engage in light physical exercise or walking outdoors",
      "Connect with trusted friends, family, or support networks",
      "Break large tasks into small, manageable steps"
    ],
    prevention: [
      "Build resilience and healthy coping mechanisms",
      "Reach out for support early during stressful life events",
      "Prioritize self-care and mental well-being"
    ],
    whenToDoctor: [
      "If depressive symptoms last longer than two weeks",
      "If symptoms interfere with work, school, or relationships",
      "Immediately if having thoughts of self-harm or suicide"
    ],
    diet: {
      eat: ["Omega-3 fatty acids (fish, walnuts)", "Whole grains and complex carbs", "Lean proteins", "Fermented foods (yogurt, kefir)", "Fresh fruits and vegetables"],
      avoid: ["Excessive alcohol and caffeine", "High-sugar processed snacks", "Highly processed fast food"],
      tips: ["Balanced nutrition supports stable brain neurotransmitter function."]
    },
    severity: "Serious"
  }
];

export const PAIN_CONDITIONS: PainCondition[] = [
  {
    id: "headache",
    title: "Headache",
    category: "Head & Brain",
    icon: "Brain",
    description: "Pain anywhere in the region of the head or neck, ranging from sharp pain to a dull ache.",
    possibleCauses: ["Tension and stress", "Dehydration", "Migraine", "Sinus congestion", "Eye strain", "High blood pressure"],
    questions: [
      "Is the pain throbbing, dull, or sharp?",
      "Are you experiencing sensitivity to light or sound?",
      "Did the pain start suddenly after a head injury?"
    ],
    severityCheck: "Seek immediate medical attention if the headache is sudden, severe ('thunderclap'), or accompanied by fever, stiff neck, confusion, or numbness.",
    homeCare: ["Rest in a quiet, dark room", "Drink 1-2 glasses of water", "Apply cool compress to forehead", "Practice gentle neck stretches"],
    whenToEmergency: ["Sudden worst headache of your life", "Accompanied by weakness, speech difficulty, or confusion", "Follows a head trauma"]
  },
  {
    id: "chest_pain",
    title: "Chest Pain",
    category: "Chest & Heart",
    icon: "Heart",
    description: "Discomfort or pain anywhere in your chest, ranging from a sharp stab to a dull ache. MUST be evaluated carefully.",
    possibleCauses: ["Acid reflux / GERD", "Muscle strain", "Anxiety or panic attack", "Angina or heart attack", "Costochondritis"],
    questions: [
      "Does the pain feel like pressure, squeezing, or tightness?",
      "Does it radiate to your arm, neck, jaw, or back?",
      "Are you experiencing shortness of breath or sweating?"
    ],
    severityCheck: "CRITICAL: Any unexplained chest pain must be treated as a potential medical emergency until cardiac causes are ruled out by clinicians.",
    homeCare: ["Stop physical activity immediately and sit down", "Try to remain calm and loosen tight clothing", "Do not ignore chest discomfort"],
    whenToEmergency: ["Crushing pressure in center of chest", "Pain radiating to jaw, left arm, or back", "Shortness of breath, dizziness, cold sweat"]
  },
  {
    id: "stomach_pain",
    title: "Stomach Pain & Abdominal Cramps",
    category: "Digestive System",
    icon: "Activity",
    description: "Pain or cramping occurring between the chest and groin region.",
    possibleCauses: ["Indigestion or gas", "Gastritis or acid reflux", "Food poisoning or gastroenteritis", "Irritable Bowel Syndrome (IBS)", "Appendicitis"],
    questions: [
      "Is the pain sharp, cramping, or burning?",
      "Is it located in the upper abdomen, lower right, or generalized?",
      "Are you experiencing nausea, vomiting, or diarrhea?"
    ],
    severityCheck: "Seek urgent care if abdominal pain is severe, sudden, tender to touch, or accompanied by high fever and persistent vomiting.",
    homeCare: ["Sip clear fluids or ginger tea", "Apply a warm compress or heating pad to abdomen", "Eat bland foods (bananas, rice, toast)"],
    whenToEmergency: ["Sudden, excruciating abdominal pain",
      "Rigid, hard abdomen tender to touch",
      "Vomiting blood or passing black stools"]
  },
  {
    id: "back_pain",
    title: "Back Pain",
    category: "Musculoskeletal",
    icon: "ShieldAlert",
    description: "Pain felt in the lower, middle, or upper back, often resulting from muscle strain or spinal alignment.",
    possibleCauses: ["Muscle or ligament strain", "Poor posture or heavy lifting", "Herniated or bulging disc", "Sciatica", "Arthritis of the spine"],
    questions: [
      "Did the pain begin after heavy lifting or sudden movement?",
      "Does the pain radiate down your leg (sciatica)?",
      "Is it worse when sitting or bending?"
    ],
    severityCheck: "Seek medical care if back pain follows trauma or is accompanied by numbness, tingling, or bowel/bladder changes.",
    homeCare: ["Apply ice for first 48 hours, then heat", "Maintain gentle movement rather than prolonged bed rest", "Practice ergonomic sitting posture"],
    whenToEmergency: ["Loss of bowel or bladder control", "Progressive leg weakness or numbness", "Severe back pain following an accident"]
  },
  {
    id: "joint_pain",
    title: "Joint & Knee Pain",
    category: "Bones & Joints",
    icon: "Activity",
    description: "Discomfort, ache, or soreness in any of the body's joints (knees, shoulders, hands, hips).",
    possibleCauses: ["Osteoarthritis", "Sports injury or ligament sprain", "Bursitis or tendonitis", "Rheumatoid arthritis", "Gout"],
    questions: [
      "Which joint is affected?",
      "Is there visible swelling, redness, or warmth?",
      "Is it painful to bear weight on the joint?"
    ],
    severityCheck: "Consult a doctor if the joint is deformed, severely swollen, or unable to bear weight.",
    homeCare: ["RICE protocol: Rest, Ice, Compression, Elevation", "Gentle range of motion exercises", "Over-the-counter anti-inflammatories if approved"],
    whenToEmergency: ["Joint looks visibly deformed or out of place", "Inability to move the joint or bear any weight", "Fever accompanied by hot, red joint swelling"]
  }
];

export const MEDICINES_DATABASE: MedicineInfo[] = [
  {
    id: "paracetamol",
    genericName: "Paracetamol (Acetaminophen)",
    brandNames: ["Tylenol", "Panadol", "Calpol", "Tylenol Extra Strength"],
    category: "Analgesic & Antipyretic",
    uses: "Commonly used for mild-to-moderate pain relief (headaches, muscle aches, toothaches) and reducing fever.",
    forms: ["Tablet", "Capsule", "Syrup / Suspension", "Suppository", "IV Infusion"],
    sideEffects: ["Rare at normal doses; potential liver damage with overdose or excessive alcohol use"],
    warnings: ["Do not exceed maximum daily dose (typically 4,000mg for adults). Avoid combining with other products containing acetaminophen."],
    interactions: ["Alcohol (increases liver toxicity risk), Warfarin (high doses may increase bleeding risk)"],
    avoidFor: ["Severe liver disease or active liver failure", "Known allergy to acetaminophen"],
    specialWarnings: {
      children: "Use weight-based pediatric suspension dosages carefully as directed on package or by pediatrician.",
      pregnancy: "Generally considered safe for short-term use during pregnancy when advised by a clinician.",
      elderly: "Use with caution; lower doses may be recommended in frail or elderly adults.",
      kidneyLiver: "Use with extreme caution or avoid in severe hepatic impairment."
    }
  },
  {
    id: "ibuprofen",
    genericName: "Ibuprofen",
    brandNames: ["Advil", "Motrin", "Nurofen"],
    category: "Nonsteroidal Anti-inflammatory Drug (NSAID)",
    uses: "Reduces inflammation, pain, and fever. Effective for headaches, menstrual cramps, arthritis, and toothaches.",
    forms: ["Tablet", "Capsule", "Liquid Gel", "Topical Gel", "Syrup"],
    sideEffects: ["Stomach upset or heartburn", "Nausea", "Dizziness", "Increased blood pressure with long-term use"],
    warnings: ["Take with food, milk, or antacid to minimize stomach irritation. Long-term use can increase cardiovascular and gastrointestinal risks."],
    interactions: ["Blood thinners (aspirin, warfarin), ACE inhibitors, diuretics, other NSAIDs"],
    avoidFor: ["Active stomach ulcers or gastrointestinal bleeding", "Severe kidney disease", "Third trimester of pregnancy"],
    specialWarnings: {
      children: "Do not give to infants under 6 months without pediatric consultation.",
      pregnancy: "Avoid during the third trimester as it may harm fetal circulation.",
      elderly: "Higher risk of gastrointestinal bleeding and kidney impairment in seniors.",
      kidneyLiver: "Avoid or use with caution in patients with reduced kidney or liver function."
    }
  },
  {
    id: "omeprazole",
    genericName: "Omeprazole",
    brandNames: ["Prilosec", "Losec", "Omez"],
    category: "Proton Pump Inhibitor (PPI)",
    uses: "Treats frequent heartburn, gastroesophageal reflux disease (GERD), stomach ulcers, and healing erosive esophagitis.",
    forms: ["Delayed-release capsule", "Delayed-release tablet", "Oral suspension"],
    sideEffects: ["Headache", "Abdominal pain", "Nausea or diarrhea", "Gas"],
    warnings: ["Long-term daily use (over 1 year) may be associated with increased risk of bone fractures and vitamin B12 deficiency."],
    interactions: ["Clopidogrel (Plavix), Methotrexate, Iron supplements, Ketoconazole"],
    avoidFor: ["Known hypersensitivity to proton pump inhibitors"],
    specialWarnings: {
      children: "Only use in children when specifically prescribed by a pediatrician.",
      pregnancy: "Consult doctor before use during pregnancy.",
      elderly: "Monitor bone density and magnesium levels during long-term use.",
      kidneyLiver: "Use with caution in severe hepatic impairment."
    }
  },
  {
    id: "cetirizine",
    genericName: "Cetirizine Hydrochloride",
    brandNames: ["Zyrtec", "Reactine", "Cetzine"],
    category: "Antihistamine",
    uses: "Relieves allergy symptoms such as runny nose, sneezing, itchy/watery eyes, and hives (urticaria).",
    forms: ["Tablet", "Chewable tablet", "Syrup"],
    sideEffects: ["Mild drowsiness", "Dry mouth", "Fatigue", "Sore throat"],
    warnings: ["May cause drowsiness in some individuals; avoid driving or operating machinery if affected."],
    interactions: ["Central nervous system depressants, alcohol, sedatives"],
    avoidFor: ["Severe kidney disease requiring dialysis", "Known allergy to cetirizine or hydroxyzine"],
    specialWarnings: {
      children: "Available in pediatric syrup for children 2 years and older with correct dosing.",
      pregnancy: "Consult clinician before use during pregnancy.",
      elderly: "May cause increased sensitivity or urinary retention in elderly males.",
      kidneyLiver: "Dose reduction required for patients with impaired kidney function."
    }
  },
  {
    id: "metformin",
    genericName: "Metformin Hydrochloride",
    brandNames: ["Glucophage", "Glumetza", "Fortamet"],
    category: "Antidiabetic Medication",
    uses: "First-line medication for the management of type 2 diabetes to help control blood glucose levels.",
    forms: ["Immediate-release tablet", "Extended-release tablet", "Oral solution"],
    sideEffects: ["Nausea, vomiting, or upset stomach", "Diarrhea", "Metallic taste in mouth"],
    warnings: ["Take with meals to reduce gastrointestinal side effects. Rare risk of lactic acidosis, especially with kidney impairment."],
    interactions: ["Alcohol, contrast dyes used in imaging scans, certain diuretics"],
    avoidFor: ["Severe kidney disease (eGFR <30)", "Metabolic acidosis or diabetic ketoacidosis"],
    specialWarnings: {
      children: "Approved for children 10 years and older with type 2 diabetes.",
      pregnancy: "Used during pregnancy only when clearly needed under specialist guidance.",
      elderly: "Regular monitoring of kidney function is essential.",
      kidneyLiver: "Contraindicated in severe renal impairment due to lactic acidosis risk."
    }
  }
];

export const NUTRITION_AND_FOOD_GUIDES = [
  {
    conditionId: "hypertension",
    conditionName: "Hypertension (High Blood Pressure)",
    eat: [
      "Potassium-rich foods (bananas, sweet potatoes, spinach)",
      "Beetroot juice (helps dilate blood vessels)",
      "Oats and high-fiber whole grains",
      "Garlic and onions (natural heart support)",
      "Berries rich in anthocyanins",
      "Low-fat yogurt and dairy"
    ],
    avoid: [
      "Excess table salt and high sodium condiments",
      "Canned soups and processed frozen meals",
      "Cured and processed meats (bacon, sausages)",
      "Pickles and salty snack chips",
      "Excessive alcohol consumption"
    ],
    hydration: "Drink 8-10 glasses of water daily. Proper hydration assists blood volume regulation.",
    tips: "Adopt the DASH (Dietary Approaches to Stop Hypertension) eating plan focusing on whole foods."
  },
  {
    conditionId: "type2_diabetes",
    conditionName: "Type 2 Diabetes Mellitus",
    eat: [
      "Non-starchy vegetables (broccoli, cauliflower, zucchini)",
      "Leafy greens (kale, spinach, collards)",
      "Legumes, lentils, and chickpeas",
      "Lean proteins (chicken breast, fish, tofu)",
      "Healthy fats (avocado, extra virgin olive oil, walnuts)",
      "Whole grains (quinoa, barley, steel-cut oats)"
    ],
    avoid: [
      "Sugary sodas, energy drinks, and packaged fruit juices",
      "White bread, pastries, and refined flour pasta",
      "Sweets, cookies, and candy bars",
      "Fried foods and trans fats",
      "High-sugar breakfast cereals"
    ],
    hydration: "Water is best. Unsweetened herbal teas and black coffee/tea without sugar are great alternatives.",
    tips: "Control carbohydrate portions and always pair carbs with fiber, protein, or healthy fat."
  },
  {
    conditionId: "gastritis",
    conditionName: "Gastritis & Acid Reflux",
    eat: [
      "Oatmeal and whole grain porridge",
      "Non-citrus fruits (bananas, melons, papayas)",
      "Lean skinless chicken and white fish",
      "Steamed or boiled green vegetables",
      "Chamomile and ginger tea",
      "Low-fat plant or dairy milks in moderation"
    ],
    avoid: [
      "Citrus fruits (lemons, oranges, grapefruit)",
      "Tomatoes and tomato-based pasta sauces",
      "Spicy hot peppers, chili powder, and hot sauces",
      "Coffee, espresso, and caffeinated sodas",
      "Fatty fried foods, fast food, and chocolate"
    ],
    hydration: "Drink room temperature water between meals rather than gulping large quantities during meals.",
    tips: "Eat smaller meals every 3-4 hours to prevent stomach acid buildup."
  },
  {
    conditionId: "general_health",
    conditionName: "General Healthy Lifestyle",
    eat: [
      "Colorful array of fresh fruits and vegetables daily",
      "Quality protein from fish, eggs, beans, or poultry",
      "Healthy monounsaturated and polyunsaturated fats",
      "High-fiber whole grains and seeds"
    ],
    avoid: [
      "Ultra-processed convenience foods",
      "Added refined sugars and high-fructose corn syrup",
      "Excessive saturated and trans fats",
      "High sodium processed meats"
    ],
    hydration: "Aim for approximately 2 to 2.5 liters of clean water daily.",
    tips: "Eat mindfully, chew thoroughly, and prioritize home-cooked meals using fresh ingredients."
  }
];

export const HOME_REMEDIES_GUIDE = [
  {
    condition: "Sore Throat",
    safeToDo: [
      "Gargle with warm salt water (1/2 teaspoon salt in 8 oz water)",
      "Sip warm honey and lemon tea",
      "Suck on soothing throat lozenges or hard candies",
      "Rest your voice"
    ],
    whatToAvoid: [
      "Very spicy or acidic foods that irritate mucous membranes",
      "Smoking or exposure to secondhand tobacco smoke"
    ],
    warningSigns: [
      "Inability to swallow saliva or liquids",
      "High fever exceeding 102°F (38.9°C)",
      "White patches on tonsils or swollen neck lymph nodes"
    ]
  },
  {
    condition: "Mild Cough & Cold",
    safeToDo: [
      "Drink plenty of warm fluids (broths, water, herbal teas)",
      "Use a cool-mist room humidifier",
      "Take steam inhalation with eucalyptus or plain water",
      "Get adequate rest and sleep"
    ],
    whatToAvoid: [
      "Exhausting physical workouts",
      "Cold, carbonated beverages that may trigger coughing"
    ],
    warningSigns: [
      "Shortness of breath or wheezing",
      "Cough lasting longer than 3 weeks",
      "Coughing up pink-tinged or bloody mucus"
    ]
  },
  {
    condition: "Minor Muscle Soreness",
    safeToDo: [
      "Apply cold ice pack for first 48 hours, then warm compresses",
      "Gentle stretching and light walking",
      "Take warm Epsom salt baths",
      "Ensure adequate hydration and magnesium intake"
    ],
    whatToAvoid: [
      "Strenuous heavy lifting before recovery",
      "Sudden jerky movements"
    ],
    warningSigns: [
      "Severe localized swelling or bruising",
      "Inability to move the limb or bear weight",
      "Numbness or tingling in extremities"
    ]
  }
];

export const EMERGENCY_GUIDELINES = {
  emergencySigns: [
    "Chest pain, pressure, or squeezing lasting more than a few minutes",
    "Difficulty breathing, shortness of breath, or choking",
    "Sudden weakness, numbness, face drooping, or slurred speech (Stroke FAST signs)",
    "Sudden severe headache ('thunderclap' headache)",
    "Uncontrolled bleeding or severe traumatic injury",
    "Sudden confusion, fainting, unresponsiveness, or loss of consciousness",
    "Severe allergic reaction (anaphylaxis) with swelling of lips, tongue, or throat",
    "High fever with stiff neck, confusion, or purple rash",
    "Vomiting blood or passing large amounts of bright red rectal bleeding",
    "Poisoning or accidental drug overdose"
  ],
  actions: [
    "Call local emergency services (e.g., 911, 112, or local emergency number) immediately.",
    "Stay calm and keep the person comfortable while waiting for medical responders.",
    "Do not move someone with suspected spinal or neck injury unless in immediate danger.",
    "If trained, administer CPR or first aid if breathing or heartbeat stops."
  ]
};
