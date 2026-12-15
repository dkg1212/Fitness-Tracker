"""
Exercise metadata: exercise_type, primary_muscles, secondary_muscles.

Muscle taxonomy follows the full 15-category hierarchy:
  Chest:       Upper Chest, Middle Chest, Lower Chest
  Back:        Latissimus Dorsi, Teres Major, Upper Trapezius, Middle Trapezius,
               Lower Trapezius, Rhomboid Major, Rhomboids, Erector Spinae,
               Rear Deltoids (back-row secondary)
  Shoulders:   Front Deltoids, Side Deltoids, Rear Deltoids,
               Supraspinatus, Infraspinatus, Teres Minor, Subscapularis
  Biceps:      Biceps Brachii, Biceps Long Head, Biceps Short Head,
               Brachialis, Brachioradialis
  Triceps:     Triceps Long Head, Triceps Lateral Head, Triceps Medial Head
  Forearms:    Wrist Flexors, Wrist Extensors, Brachioradialis, Pronator Teres
  Quads:       Rectus Femoris, Vastus Lateralis, Vastus Medialis, Vastus Intermedius
  Hamstrings:  Biceps Femoris Long Head, Biceps Femoris Short Head,
               Semitendinosus, Semimembranosus
  Glutes:      Gluteus Maximus, Gluteus Medius, Gluteus Minimus
  Adductors:   Adductor Magnus, Adductor Longus, Gracilis
  Calves:      Gastrocnemius Medial Head, Gastrocnemius Lateral Head, Soleus
  Core:        Rectus Abdominis, External Obliques, Internal Obliques,
               Transverse Abdominis
  Hip Flexors: Iliopsoas, Rectus Femoris, Tensor Fasciae Latae

Rules:
- Compound = recruits 2+ major muscle groups across 2+ joints.
- Isolation = primarily targets one muscle group through one joint.
- primary_muscles: the muscle(s) doing the main work.
- secondary_muscles: muscles assisting significantly (not just stabilising).
"""

# (exercise_type, primary_muscles, secondary_muscles)
EXERCISE_META: dict[str, tuple[str, list[str], list[str]]] = {

    # ── CHEST ────────────────────────────────────────────────────────────────
    "Barbell Bench Press": (
        "Compound",
        ["Middle Chest"],
        ["Triceps Lateral Head", "Triceps Long Head", "Front Deltoids"],
    ),
    "Incline Barbell Bench Press": (
        "Compound",
        ["Upper Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Decline Bench Press": (
        "Compound",
        ["Lower Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Dumbbell Bench Press": (
        "Compound",
        ["Middle Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Incline Dumbbell Press": (
        "Compound",
        ["Upper Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Dumbbell Fly": (
        "Isolation",
        ["Middle Chest"],
        ["Front Deltoids"],
    ),
    "Incline Dumbbell Fly": (
        "Isolation",
        ["Upper Chest"],
        ["Front Deltoids"],
    ),
    "Cable Crossover": (
        "Isolation",
        ["Middle Chest", "Lower Chest"],
        ["Front Deltoids"],
    ),
    "Pec Deck": (
        "Isolation",
        ["Middle Chest"],
        [],
    ),
    "Push-Up": (
        "Compound",
        ["Middle Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Chest Dip": (
        "Compound",
        ["Lower Chest"],
        ["Triceps Long Head", "Front Deltoids"],
    ),
    "Machine Chest Press": (
        "Compound",
        ["Middle Chest"],
        ["Triceps Lateral Head", "Front Deltoids"],
    ),
    "Close-Grip Bench Press": (
        "Compound",
        ["Triceps Lateral Head", "Triceps Long Head"],
        ["Middle Chest", "Front Deltoids"],
    ),

    # ── BACK ─────────────────────────────────────────────────────────────────
    "Deadlift": (
        "Compound",
        ["Erector Spinae", "Latissimus Dorsi"],
        ["Gluteus Maximus", "Biceps Femoris Long Head", "Semitendinosus",
         "Upper Trapezius", "Middle Trapezius"],
    ),
    "Romanian Deadlift": (
        "Compound",
        ["Biceps Femoris Long Head", "Semitendinosus"],
        ["Gluteus Maximus", "Erector Spinae"],
    ),
    "Stiff-Leg Dumbbell Deadlift": (
        "Compound",
        ["Biceps Femoris Long Head", "Semimembranosus"],
        ["Gluteus Maximus", "Erector Spinae"],
    ),
    "Rack Pull": (
        "Compound",
        ["Upper Trapezius", "Middle Trapezius"],
        ["Erector Spinae", "Gluteus Maximus", "Biceps Femoris Long Head"],
    ),
    "Barbell Row": (
        "Compound",
        ["Latissimus Dorsi", "Rhomboid Major"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Erector Spinae"],
    ),
    "Pendlay Row": (
        "Compound",
        ["Latissimus Dorsi", "Rhomboid Major"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Erector Spinae"],
    ),
    "One-Arm Dumbbell Row": (
        "Compound",
        ["Latissimus Dorsi", "Rhomboid Major"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
    ),
    "T-Bar Row": (
        "Compound",
        ["Latissimus Dorsi", "Rhomboid Major"],
        ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
    ),
    "Chest-Supported Row": (
        "Compound",
        ["Rhomboid Major", "Latissimus Dorsi"],
        ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
    ),
    "Seated Cable Row": (
        "Compound",
        ["Latissimus Dorsi", "Rhomboid Major"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
    ),
    "Pull-Up": (
        "Compound",
        ["Latissimus Dorsi"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Rhomboid Major"],
    ),
    "Chin-Up": (
        "Compound",
        ["Latissimus Dorsi", "Biceps Brachii"],
        ["Brachialis", "Rear Deltoids", "Rhomboid Major"],
    ),
    "Neutral Grip Pull-Up": (
        "Compound",
        ["Latissimus Dorsi"],
        ["Biceps Brachii", "Brachialis", "Brachioradialis", "Teres Major", "Rhomboid Major"],
    ),
    "Lat Pulldown": (
        "Compound",
        ["Latissimus Dorsi"],
        ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
    ),
    "Neutral Grip Lat Pulldown": (
        "Compound",
        ["Latissimus Dorsi"],
        ["Biceps Brachii", "Brachialis", "Brachioradialis", "Teres Major", "Rhomboid Major"],
    ),
    "Wide Grip Lat Pulldown": (
        "Compound",
        ["Latissimus Dorsi"],
        ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
    ),
    "Straight-Arm Pulldown": (
        "Isolation",
        ["Latissimus Dorsi"],
        ["Triceps Long Head", "Teres Major"],
    ),
    "Face Pull": (
        "Isolation",
        ["Rear Deltoids"],
        ["Middle Trapezius", "Rhomboid Major", "Infraspinatus", "Teres Minor"],
    ),

    # ── SHOULDERS ────────────────────────────────────────────────────────────
    "Overhead Press": (
        "Compound",
        ["Front Deltoids", "Side Deltoids"],
        ["Triceps Lateral Head", "Upper Trapezius", "Supraspinatus"],
    ),
    "Seated Dumbbell Press": (
        "Compound",
        ["Front Deltoids", "Side Deltoids"],
        ["Triceps Lateral Head", "Supraspinatus"],
    ),
    "Arnold Press": (
        "Compound",
        ["Front Deltoids", "Side Deltoids"],
        ["Triceps Lateral Head", "Rear Deltoids", "Supraspinatus"],
    ),
    "Machine Shoulder Press": (
        "Compound",
        ["Front Deltoids", "Side Deltoids"],
        ["Triceps Lateral Head"],
    ),
    "Lateral Raise": (
        "Isolation",
        ["Side Deltoids"],
        ["Supraspinatus"],
    ),
    "Cable Lateral Raise": (
        "Isolation",
        ["Side Deltoids"],
        ["Supraspinatus"],
    ),
    "Rear Delt Fly": (
        "Isolation",
        ["Rear Deltoids"],
        ["Rhomboid Major", "Middle Trapezius", "Infraspinatus", "Teres Minor"],
    ),
    "Upright Row": (
        "Compound",
        ["Side Deltoids", "Upper Trapezius"],
        ["Biceps Brachii", "Front Deltoids", "Supraspinatus"],
    ),
    "Shrug": (
        "Isolation",
        ["Upper Trapezius"],
        ["Middle Trapezius", "Levator Scapulae"],
    ),
    "Dumbbell Shrug": (
        "Isolation",
        ["Upper Trapezius"],
        ["Middle Trapezius", "Levator Scapulae"],
    ),

    # ── QUADS ─────────────────────────────────────────────────────────────────
    "Back Squat": (
        "Compound",
        ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
        ["Gluteus Maximus", "Biceps Femoris Long Head", "Erector Spinae"],
    ),
    "Front Squat": (
        "Compound",
        ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
        ["Gluteus Maximus", "Upper Trapezius"],
    ),
    "Goblet Squat": (
        "Compound",
        ["Rectus Femoris", "Vastus Medialis"],
        ["Gluteus Maximus", "Transverse Abdominis"],
    ),
    "Leg Press": (
        "Compound",
        ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
        ["Gluteus Maximus", "Biceps Femoris Long Head"],
    ),
    "Hack Squat": (
        "Compound",
        ["Vastus Lateralis", "Vastus Medialis", "Rectus Femoris"],
        ["Gluteus Maximus"],
    ),
    "Bulgarian Split Squat": (
        "Compound",
        ["Rectus Femoris", "Vastus Medialis", "Gluteus Maximus"],
        ["Biceps Femoris Long Head", "Gastrocnemius Medial Head"],
    ),
    "Leg Extension": (
        "Isolation",
        ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis", "Vastus Intermedius"],
        [],
    ),
    "Walking Lunge": (
        "Compound",
        ["Rectus Femoris", "Vastus Medialis", "Gluteus Maximus"],
        ["Biceps Femoris Long Head", "Gastrocnemius Medial Head"],
    ),

    # ── HAMSTRINGS ────────────────────────────────────────────────────────────
    "Lying Leg Curl": (
        "Isolation",
        ["Biceps Femoris Long Head", "Biceps Femoris Short Head", "Semitendinosus"],
        [],
    ),
    "Seated Leg Curl": (
        "Isolation",
        ["Biceps Femoris Long Head", "Semimembranosus", "Semitendinosus"],
        [],
    ),
    "Nordic Curl": (
        "Isolation",
        ["Biceps Femoris Long Head", "Semitendinosus"],
        ["Gluteus Maximus"],
    ),
    "Good Morning": (
        "Compound",
        ["Biceps Femoris Long Head", "Semimembranosus", "Erector Spinae"],
        ["Gluteus Maximus"],
    ),

    # ── GLUTES ────────────────────────────────────────────────────────────────
    "Hip Thrust": (
        "Compound",
        ["Gluteus Maximus"],
        ["Biceps Femoris Long Head", "Semimembranosus"],
    ),
    "Glute Bridge": (
        "Compound",
        ["Gluteus Maximus"],
        ["Biceps Femoris Long Head"],
    ),
    "Cable Kickback": (
        "Isolation",
        ["Gluteus Maximus"],
        ["Biceps Femoris Long Head"],
    ),
    "Kettlebell Swing": (
        "Compound",
        ["Gluteus Maximus", "Biceps Femoris Long Head"],
        ["Erector Spinae", "Rectus Abdominis"],
    ),
    "Sumo Deadlift": (
        "Compound",
        ["Gluteus Maximus", "Adductor Magnus"],
        ["Rectus Femoris", "Erector Spinae", "Upper Trapezius"],
    ),

    # ── BICEPS ────────────────────────────────────────────────────────────────
    "Barbell Curl": (
        "Isolation",
        ["Biceps Brachii"],
        ["Brachialis", "Brachioradialis"],
    ),
    "Dumbbell Curl": (
        "Isolation",
        ["Biceps Brachii"],
        ["Brachialis", "Brachioradialis"],
    ),
    "Hammer Curl": (
        "Isolation",
        ["Brachialis", "Brachioradialis"],
        ["Biceps Brachii"],
    ),
    "Incline Dumbbell Curl": (
        "Isolation",
        ["Biceps Long Head"],
        ["Brachialis"],
    ),
    "Preacher Curl": (
        "Isolation",
        ["Biceps Short Head"],
        ["Brachialis"],
    ),
    "Cable Curl": (
        "Isolation",
        ["Biceps Brachii"],
        ["Brachialis", "Brachioradialis"],
    ),
    "Concentration Curl": (
        "Isolation",
        ["Biceps Short Head"],
        ["Brachialis"],
    ),
    "Reverse Curl": (
        "Isolation",
        ["Brachioradialis"],
        ["Biceps Brachii", "Wrist Extensors"],
    ),

    # ── TRICEPS ───────────────────────────────────────────────────────────────
    "Tricep Pushdown": (
        "Isolation",
        ["Triceps Lateral Head"],
        ["Triceps Medial Head"],
    ),
    "Rope Pushdown": (
        "Isolation",
        ["Triceps Lateral Head"],
        ["Triceps Medial Head"],
    ),
    "Overhead Tricep Extension": (
        "Isolation",
        ["Triceps Long Head"],
        ["Triceps Lateral Head"],
    ),
    "Skull Crusher": (
        "Isolation",
        ["Triceps Long Head", "Triceps Lateral Head"],
        ["Triceps Medial Head"],
    ),
    "Bench Dip": (
        "Compound",
        ["Triceps Lateral Head", "Triceps Long Head"],
        ["Front Deltoids", "Middle Chest"],
    ),

    # ── CORE ──────────────────────────────────────────────────────────────────
    "Plank": (
        "Isolation",
        ["Transverse Abdominis", "Rectus Abdominis"],
        ["External Obliques", "Erector Spinae"],
    ),
    "Side Plank": (
        "Isolation",
        ["External Obliques", "Transverse Abdominis"],
        ["Gluteus Medius", "Rectus Abdominis"],
    ),
    "Hanging Leg Raise": (
        "Isolation",
        ["Rectus Abdominis"],
        ["External Obliques", "Iliopsoas"],
    ),
    "Cable Crunch": (
        "Isolation",
        ["Rectus Abdominis"],
        ["External Obliques"],
    ),
    "Ab Wheel Rollout": (
        "Compound",
        ["Transverse Abdominis", "Rectus Abdominis"],
        ["Latissimus Dorsi", "Triceps Long Head"],
    ),
    "Russian Twist": (
        "Isolation",
        ["External Obliques", "Internal Obliques"],
        ["Rectus Abdominis"],
    ),
    "Dead Bug": (
        "Isolation",
        ["Transverse Abdominis", "Rectus Abdominis"],
        ["Iliopsoas"],
    ),

    # ── CALVES ────────────────────────────────────────────────────────────────
    "Standing Calf Raise": (
        "Isolation",
        ["Gastrocnemius Medial Head", "Gastrocnemius Lateral Head"],
        ["Soleus"],
    ),
    "Seated Calf Raise": (
        "Isolation",
        ["Soleus"],
        ["Gastrocnemius Medial Head"],
    ),
    "Leg Press Calf Raise": (
        "Isolation",
        ["Gastrocnemius Medial Head", "Gastrocnemius Lateral Head"],
        ["Soleus"],
    ),

    # ── FOREARMS ──────────────────────────────────────────────────────────────
    "Wrist Curl": (
        "Isolation",
        ["Wrist Flexors"],
        ["Pronator Teres"],
    ),
    "Reverse Wrist Curl": (
        "Isolation",
        ["Wrist Extensors"],
        [],
    ),
    "Farmers Walk": (
        "Compound",
        ["Wrist Flexors", "Upper Trapezius"],
        ["Brachioradialis", "Erector Spinae", "Gluteus Medius"],
    ),
}
