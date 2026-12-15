/**
 * Client-side mirror of backend/lib/exercise_meta.py
 *
 * Full 15-category muscle taxonomy:
 *   Chest · Back · Shoulders · Biceps · Triceps · Forearms
 *   Quadriceps · Hamstrings · Glutes · Adductors · Calves · Core
 *   Hip Flexors · Neck
 */
export interface ExerciseMeta {
  exerciseType: "Compound" | "Isolation";
  primaryMuscles: string[];
  secondaryMuscles: string[];
  isTimeBased?: boolean;
}

/** Time-based exercises measured in seconds rather than reps. */
export const TIME_BASED_EXERCISES = new Set([
  "Plank",
  "Side Plank",
  "Dead Hang",
  "Wall Sit",
  "L-Sit",
  "Hollow Body Hold",
  "Superman Hold",
  "Glute Bridge",
]);

export const EXERCISE_META: Record<string, ExerciseMeta> = {

  // ── CHEST ──────────────────────────────────────────────────────────────────
  "Barbell Bench Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Triceps Long Head", "Front Deltoids"],
  },
  "Incline Barbell Bench Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Upper Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Decline Bench Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Lower Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Dumbbell Bench Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Incline Dumbbell Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Upper Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Dumbbell Fly": {
    exerciseType: "Isolation",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: ["Front Deltoids"],
  },
  "Incline Dumbbell Fly": {
    exerciseType: "Isolation",
    primaryMuscles: ["Upper Chest"],
    secondaryMuscles: ["Front Deltoids"],
  },
  "Cable Crossover": {
    exerciseType: "Isolation",
    primaryMuscles: ["Middle Chest", "Lower Chest"],
    secondaryMuscles: ["Front Deltoids"],
  },
  "Pec Deck": {
    exerciseType: "Isolation",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: [],
  },
  "Push-Up": {
    exerciseType: "Compound",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Chest Dip": {
    exerciseType: "Compound",
    primaryMuscles: ["Lower Chest"],
    secondaryMuscles: ["Triceps Long Head", "Front Deltoids"],
  },
  "Machine Chest Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Middle Chest"],
    secondaryMuscles: ["Triceps Lateral Head", "Front Deltoids"],
  },
  "Close-Grip Bench Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Triceps Lateral Head", "Triceps Long Head"],
    secondaryMuscles: ["Middle Chest", "Front Deltoids"],
  },

  // ── BACK ───────────────────────────────────────────────────────────────────
  "Deadlift": {
    exerciseType: "Compound",
    primaryMuscles: ["Erector Spinae", "Latissimus Dorsi"],
    secondaryMuscles: ["Gluteus Maximus", "Biceps Femoris Long Head", "Semitendinosus", "Upper Trapezius", "Middle Trapezius"],
  },
  "Romanian Deadlift": {
    exerciseType: "Compound",
    primaryMuscles: ["Biceps Femoris Long Head", "Semitendinosus"],
    secondaryMuscles: ["Gluteus Maximus", "Erector Spinae"],
  },
  "Stiff-Leg Dumbbell Deadlift": {
    exerciseType: "Compound",
    primaryMuscles: ["Biceps Femoris Long Head", "Semimembranosus"],
    secondaryMuscles: ["Gluteus Maximus", "Erector Spinae"],
  },
  "Rack Pull": {
    exerciseType: "Compound",
    primaryMuscles: ["Upper Trapezius", "Middle Trapezius"],
    secondaryMuscles: ["Erector Spinae", "Gluteus Maximus", "Biceps Femoris Long Head"],
  },
  "Barbell Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboid Major"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Erector Spinae"],
  },
  "Pendlay Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboid Major"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Erector Spinae"],
  },
  "One-Arm Dumbbell Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboid Major"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
  },
  "T-Bar Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboid Major"],
    secondaryMuscles: ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
  },
  "Chest-Supported Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Rhomboid Major", "Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
  },
  "Seated Cable Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Rhomboid Major"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
  },
  "Pull-Up": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids", "Rhomboid Major"],
  },
  "Chin-Up": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi", "Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Rear Deltoids", "Rhomboid Major"],
  },
  "Neutral Grip Pull-Up": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Brachioradialis", "Teres Major", "Rhomboid Major"],
  },
  "Lat Pulldown": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Rear Deltoids"],
  },
  "Neutral Grip Lat Pulldown": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Brachialis", "Brachioradialis", "Teres Major", "Rhomboid Major"],
  },
  "Wide Grip Lat Pulldown": {
    exerciseType: "Compound",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Biceps Brachii", "Rear Deltoids", "Middle Trapezius"],
  },
  "Straight-Arm Pulldown": {
    exerciseType: "Isolation",
    primaryMuscles: ["Latissimus Dorsi"],
    secondaryMuscles: ["Triceps Long Head", "Teres Major"],
  },
  "Face Pull": {
    exerciseType: "Isolation",
    primaryMuscles: ["Rear Deltoids"],
    secondaryMuscles: ["Middle Trapezius", "Rhomboid Major", "Infraspinatus", "Teres Minor"],
  },

  // ── SHOULDERS ──────────────────────────────────────────────────────────────
  "Overhead Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Front Deltoids", "Side Deltoids"],
    secondaryMuscles: ["Triceps Lateral Head", "Upper Trapezius", "Supraspinatus"],
  },
  "Seated Dumbbell Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Front Deltoids", "Side Deltoids"],
    secondaryMuscles: ["Triceps Lateral Head", "Supraspinatus"],
  },
  "Arnold Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Front Deltoids", "Side Deltoids"],
    secondaryMuscles: ["Triceps Lateral Head", "Rear Deltoids", "Supraspinatus"],
  },
  "Machine Shoulder Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Front Deltoids", "Side Deltoids"],
    secondaryMuscles: ["Triceps Lateral Head"],
  },
  "Lateral Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Side Deltoids"],
    secondaryMuscles: ["Supraspinatus"],
  },
  "Cable Lateral Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Side Deltoids"],
    secondaryMuscles: ["Supraspinatus"],
  },
  "Rear Delt Fly": {
    exerciseType: "Isolation",
    primaryMuscles: ["Rear Deltoids"],
    secondaryMuscles: ["Rhomboid Major", "Middle Trapezius", "Infraspinatus", "Teres Minor"],
  },
  "Upright Row": {
    exerciseType: "Compound",
    primaryMuscles: ["Side Deltoids", "Upper Trapezius"],
    secondaryMuscles: ["Biceps Brachii", "Front Deltoids", "Supraspinatus"],
  },
  "Shrug": {
    exerciseType: "Isolation",
    primaryMuscles: ["Upper Trapezius"],
    secondaryMuscles: ["Middle Trapezius", "Levator Scapulae"],
  },
  "Dumbbell Shrug": {
    exerciseType: "Isolation",
    primaryMuscles: ["Upper Trapezius"],
    secondaryMuscles: ["Middle Trapezius", "Levator Scapulae"],
  },

  // ── QUADS ──────────────────────────────────────────────────────────────────
  "Back Squat": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
    secondaryMuscles: ["Gluteus Maximus", "Biceps Femoris Long Head", "Erector Spinae"],
  },
  "Front Squat": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
    secondaryMuscles: ["Gluteus Maximus", "Upper Trapezius"],
  },
  "Goblet Squat": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Medialis"],
    secondaryMuscles: ["Gluteus Maximus", "Transverse Abdominis"],
  },
  "Leg Press": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis"],
    secondaryMuscles: ["Gluteus Maximus", "Biceps Femoris Long Head"],
  },
  "Hack Squat": {
    exerciseType: "Compound",
    primaryMuscles: ["Vastus Lateralis", "Vastus Medialis", "Rectus Femoris"],
    secondaryMuscles: ["Gluteus Maximus"],
  },
  "Bulgarian Split Squat": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Medialis", "Gluteus Maximus"],
    secondaryMuscles: ["Biceps Femoris Long Head", "Gastrocnemius Medial Head"],
  },
  "Leg Extension": {
    exerciseType: "Isolation",
    primaryMuscles: ["Rectus Femoris", "Vastus Lateralis", "Vastus Medialis", "Vastus Intermedius"],
    secondaryMuscles: [],
  },
  "Walking Lunge": {
    exerciseType: "Compound",
    primaryMuscles: ["Rectus Femoris", "Vastus Medialis", "Gluteus Maximus"],
    secondaryMuscles: ["Biceps Femoris Long Head", "Gastrocnemius Medial Head"],
  },

  // ── HAMSTRINGS ─────────────────────────────────────────────────────────────
  "Lying Leg Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Femoris Long Head", "Biceps Femoris Short Head", "Semitendinosus"],
    secondaryMuscles: [],
  },
  "Seated Leg Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Femoris Long Head", "Semimembranosus", "Semitendinosus"],
    secondaryMuscles: [],
  },
  "Nordic Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Femoris Long Head", "Semitendinosus"],
    secondaryMuscles: ["Gluteus Maximus"],
  },
  "Good Morning": {
    exerciseType: "Compound",
    primaryMuscles: ["Biceps Femoris Long Head", "Semimembranosus", "Erector Spinae"],
    secondaryMuscles: ["Gluteus Maximus"],
  },

  // ── GLUTES ─────────────────────────────────────────────────────────────────
  "Hip Thrust": {
    exerciseType: "Compound",
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Biceps Femoris Long Head", "Semimembranosus"],
  },
  "Glute Bridge": {
    exerciseType: "Compound",
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Biceps Femoris Long Head"],
    isTimeBased: true,
  },
  "Cable Kickback": {
    exerciseType: "Isolation",
    primaryMuscles: ["Gluteus Maximus"],
    secondaryMuscles: ["Biceps Femoris Long Head"],
  },
  "Kettlebell Swing": {
    exerciseType: "Compound",
    primaryMuscles: ["Gluteus Maximus", "Biceps Femoris Long Head"],
    secondaryMuscles: ["Erector Spinae", "Rectus Abdominis"],
  },
  "Sumo Deadlift": {
    exerciseType: "Compound",
    primaryMuscles: ["Gluteus Maximus", "Adductor Magnus"],
    secondaryMuscles: ["Rectus Femoris", "Erector Spinae", "Upper Trapezius"],
  },

  // ── BICEPS ─────────────────────────────────────────────────────────────────
  "Barbell Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Brachioradialis"],
  },
  "Dumbbell Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Brachioradialis"],
  },
  "Hammer Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Brachialis", "Brachioradialis"],
    secondaryMuscles: ["Biceps Brachii"],
  },
  "Incline Dumbbell Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Long Head"],
    secondaryMuscles: ["Brachialis"],
  },
  "Preacher Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Short Head"],
    secondaryMuscles: ["Brachialis"],
  },
  "Cable Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Brachii"],
    secondaryMuscles: ["Brachialis", "Brachioradialis"],
  },
  "Concentration Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Biceps Short Head"],
    secondaryMuscles: ["Brachialis"],
  },
  "Reverse Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Brachioradialis"],
    secondaryMuscles: ["Biceps Brachii", "Wrist Extensors"],
  },

  // ── TRICEPS ────────────────────────────────────────────────────────────────
  "Tricep Pushdown": {
    exerciseType: "Isolation",
    primaryMuscles: ["Triceps Lateral Head"],
    secondaryMuscles: ["Triceps Medial Head"],
  },
  "Rope Pushdown": {
    exerciseType: "Isolation",
    primaryMuscles: ["Triceps Lateral Head"],
    secondaryMuscles: ["Triceps Medial Head"],
  },
  "Overhead Tricep Extension": {
    exerciseType: "Isolation",
    primaryMuscles: ["Triceps Long Head"],
    secondaryMuscles: ["Triceps Lateral Head"],
  },
  "Skull Crusher": {
    exerciseType: "Isolation",
    primaryMuscles: ["Triceps Long Head", "Triceps Lateral Head"],
    secondaryMuscles: ["Triceps Medial Head"],
  },
  "Bench Dip": {
    exerciseType: "Compound",
    primaryMuscles: ["Triceps Lateral Head", "Triceps Long Head"],
    secondaryMuscles: ["Front Deltoids", "Middle Chest"],
  },

  // ── CORE ───────────────────────────────────────────────────────────────────
  "Plank": {
    exerciseType: "Isolation",
    primaryMuscles: ["Transverse Abdominis", "Rectus Abdominis"],
    secondaryMuscles: ["External Obliques", "Erector Spinae"],
    isTimeBased: true,
  },
  "Side Plank": {
    exerciseType: "Isolation",
    primaryMuscles: ["External Obliques", "Transverse Abdominis"],
    secondaryMuscles: ["Gluteus Medius", "Rectus Abdominis"],
    isTimeBased: true,
  },
  "Hanging Leg Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Rectus Abdominis"],
    secondaryMuscles: ["External Obliques", "Iliopsoas"],
  },
  "Cable Crunch": {
    exerciseType: "Isolation",
    primaryMuscles: ["Rectus Abdominis"],
    secondaryMuscles: ["External Obliques"],
  },
  "Ab Wheel Rollout": {
    exerciseType: "Compound",
    primaryMuscles: ["Transverse Abdominis", "Rectus Abdominis"],
    secondaryMuscles: ["Latissimus Dorsi", "Triceps Long Head"],
  },
  "Russian Twist": {
    exerciseType: "Isolation",
    primaryMuscles: ["External Obliques", "Internal Obliques"],
    secondaryMuscles: ["Rectus Abdominis"],
  },
  "Dead Bug": {
    exerciseType: "Isolation",
    primaryMuscles: ["Transverse Abdominis", "Rectus Abdominis"],
    secondaryMuscles: ["Iliopsoas"],
  },

  // ── CALVES ─────────────────────────────────────────────────────────────────
  "Standing Calf Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Gastrocnemius Medial Head", "Gastrocnemius Lateral Head"],
    secondaryMuscles: ["Soleus"],
  },
  "Seated Calf Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Soleus"],
    secondaryMuscles: ["Gastrocnemius Medial Head"],
  },
  "Leg Press Calf Raise": {
    exerciseType: "Isolation",
    primaryMuscles: ["Gastrocnemius Medial Head", "Gastrocnemius Lateral Head"],
    secondaryMuscles: ["Soleus"],
  },

  // ── FOREARMS ───────────────────────────────────────────────────────────────
  "Wrist Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Wrist Flexors"],
    secondaryMuscles: ["Pronator Teres"],
  },
  "Reverse Wrist Curl": {
    exerciseType: "Isolation",
    primaryMuscles: ["Wrist Extensors"],
    secondaryMuscles: [],
  },
  "Farmers Walk": {
    exerciseType: "Compound",
    primaryMuscles: ["Wrist Flexors", "Upper Trapezius"],
    secondaryMuscles: ["Brachioradialis", "Erector Spinae", "Gluteus Medius"],
  },
};
