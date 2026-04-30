import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, ChevronDown, ChevronUp, Check, Timer, X } from "lucide-react";
import { useWorkoutStore } from "../../store/workoutStore";
import type { ActiveExercise, WorkoutExerciseInput } from "../../store/workoutStore";
import { useAuthStore } from "../../store/authStore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import ExercisePickerModal from "../../components/ExercisePickerModal";

interface WorkoutTemplate {
  name: string;
  muscles: string;
  exercises: WorkoutExerciseInput[];
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function ExerciseCard({ exercise }: { exercise: ActiveExercise }) {
  const { addSet, removeSet, updateSet, toggleSetComplete, removeExercise, updateNotes } = useWorkoutStore();
  const [collapsed, setCollapsed] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const completedSets = exercise.sets.filter((s) => s.completed).length;

  return (
    <div className="bg-[#FFFFFF] rounded-2xl border border-[#2a2a2a] overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E5E7EB]">
        <div className="flex-1">
          <p className="text-[#2563EB] font-heading text-lg tracking-wider">{exercise.name}</p>
          <p className="text-gray-500 text-xs">{exercise.muscleGroup} - {exercise.equipment}</p>
        </div>
        <span className="text-xs text-gray-500">{completedSets}/{exercise.sets.length} sets</span>
        <button onClick={() => setCollapsed(!collapsed)} className="text-gray-500 hover:text-gray-900 transition-colors ml-1">
          {collapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        </button>
        <button onClick={() => removeExercise(exercise.id)} className="text-gray-600 hover:text-[#FF2D2D] transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-2">
          <div className="grid grid-cols-[30px_1fr_1fr_1fr_40px] gap-2 text-xs text-gray-500 uppercase tracking-widest pb-1">
            <span>Set</span>
            <span className="text-center">Previous</span>
            <span className="text-center">KG</span>
            <span className="text-center">Reps</span>
            <span />
          </div>

          {exercise.sets.map((set, idx) => (
            <div
              key={set.id}
              className={`grid grid-cols-[30px_1fr_1fr_1fr_40px] gap-2 items-center rounded-xl px-2 py-2 transition-all ${
                set.completed ? "bg-[#2563EB]/10" : "bg-[#FFFFFF]"
              }`}
            >
              <span className={`text-sm font-bold text-center ${set.completed ? "text-[#2563EB]" : "text-gray-500"}`}>
                {idx + 1}
              </span>
              <span className="text-center text-xs text-gray-600">-</span>
              <input
                type="number"
                value={set.weight}
                onChange={(e) => updateSet(exercise.id, set.id, "weight", e.target.value)}
                className="text-center bg-[#E5E7EB] rounded-lg py-1.5 text-gray-900 text-sm w-full outline-none focus:ring-1 focus:ring-[#2563EB] transition-all"
              />
              <input
                type="text"
                value={set.reps}
                onChange={(e) => updateSet(exercise.id, set.id, "reps", e.target.value)}
                className="text-center bg-[#E5E7EB] rounded-lg py-1.5 text-gray-900 text-sm w-full outline-none focus:ring-1 focus:ring-[#2563EB] transition-all"
              />
              <button
                onClick={() => toggleSetComplete(exercise.id, set.id)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto transition-all ${
                  set.completed ? "bg-[#2563EB] text-white" : "bg-[#D1D5DB] text-gray-500 hover:bg-[#2563EB]/20 hover:text-[#2563EB]"
                }`}
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ))}

          {showNotes && (
            <textarea
              value={exercise.notes}
              onChange={(e) => updateNotes(exercise.id, e.target.value)}
              placeholder="Add notes..."
              rows={2}
              className="w-full bg-[#FFFFFF] border border-[#D1D5DB] rounded-xl px-3 py-2 text-gray-900 text-sm outline-none focus:border-[#2563EB] transition-colors resize-none placeholder:text-gray-600 mt-2"
            />
          )}

          <div className="flex gap-2 pt-1">
            <button
              onClick={() => addSet(exercise.id)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#E5E7EB] hover:bg-[#2563EB]/10 hover:text-[#2563EB] text-gray-500 text-sm transition-all"
            >
              <Plus className="w-4 h-4" /> Add Set
            </button>
            <button
              onClick={() => setShowNotes(!showNotes)}
              className="px-4 py-2 rounded-xl bg-[#E5E7EB] text-gray-500 text-xs transition-all"
            >
              Notes
            </button>
            <button
              onClick={() => removeSet(exercise.id, exercise.sets[exercise.sets.length - 1]?.id)}
              disabled={exercise.sets.length <= 1}
              className="px-3 py-2 rounded-xl bg-[#E5E7EB] text-gray-600 hover:text-[#FF2D2D] transition-all disabled:opacity-30"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const builtInTemplates: WorkoutTemplate[] = [
  {
    name: "CHEST + TRICEPS",
    muscles: "Chest, Triceps",
    exercises: [
      { name: "Bench Press", muscleGroup: "Chest", equipment: "Barbell", notes: "" },
      { name: "Incline Dumbbell Press", muscleGroup: "Chest", equipment: "Dumbbell", notes: "" },
      { name: "Tricep Pushdown", muscleGroup: "Triceps", equipment: "Cable", notes: "" },
    ],
  },
  {
    name: "BACK + BICEPS",
    muscles: "Back, Biceps",
    exercises: [
      { name: "Lat Pulldown", muscleGroup: "Back", equipment: "Cable", notes: "" },
      { name: "Barbell Row", muscleGroup: "Back", equipment: "Barbell", notes: "" },
      { name: "Dumbbell Curl", muscleGroup: "Biceps", equipment: "Dumbbell", notes: "" },
    ],
  },
  {
    name: "LEGS",
    muscles: "Quads, Hamstrings, Glutes",
    exercises: [
      { name: "Squat", muscleGroup: "Quads", equipment: "Barbell", notes: "" },
      { name: "Romanian Deadlift", muscleGroup: "Hamstrings", equipment: "Barbell", notes: "" },
      { name: "Leg Press", muscleGroup: "Quads", equipment: "Machine", notes: "" },
    ],
  },
  {
    name: "PUSH",
    muscles: "Chest, Shoulders, Triceps",
    exercises: [
      { name: "Bench Press", muscleGroup: "Chest", equipment: "Barbell", notes: "" },
      { name: "Shoulder Press", muscleGroup: "Shoulders", equipment: "Dumbbell", notes: "" },
      { name: "Lateral Raise", muscleGroup: "Shoulders", equipment: "Dumbbell", notes: "" },
      { name: "Tricep Pushdown", muscleGroup: "Triceps", equipment: "Cable", notes: "" },
    ],
  },
  {
    name: "PULL",
    muscles: "Back, Biceps, Rear Delts",
    exercises: [
      { name: "Deadlift", muscleGroup: "Back", equipment: "Barbell", notes: "" },
      { name: "Seated Row", muscleGroup: "Back", equipment: "Cable", notes: "" },
      { name: "Face Pull", muscleGroup: "Shoulders", equipment: "Cable", notes: "" },
      { name: "Hammer Curl", muscleGroup: "Biceps", equipment: "Dumbbell", notes: "" },
    ],
  },
];

export default function ActiveWorkout() {
  const {
    isWorkoutActive, workoutTitle, exercises, elapsedSeconds,
    startWorkout, endWorkout, saveWorkout, addExercise, tickTimer, setWorkoutTitle,
  } = useWorkoutStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [showPicker, setShowPicker] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTemplateBuilderOpen, setIsTemplateBuilderOpen] = useState(false);
  const [templateDraftName, setTemplateDraftName] = useState("");
  const [templateDraftExercises, setTemplateDraftExercises] = useState<WorkoutExerciseInput[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [customTemplates, setCustomTemplates] = useState<WorkoutTemplate[]>(() => {
    const saved = localStorage.getItem("customTemplates");
    return saved ? JSON.parse(saved) : [];
  });

  const openTemplateBuilder = () => {
    setTemplateDraftName("");
    setTemplateDraftExercises([]);
    setIsTemplateBuilderOpen(true);
  };

  const handleTemplateExerciseSelect = (exercise: WorkoutExerciseInput) => {
    const normalized = { ...exercise, notes: "" };
    const duplicate = templateDraftExercises.some(
      (item) => item.name === normalized.name && item.muscleGroup === normalized.muscleGroup,
    );

    if (duplicate) {
      toast("Exercise already added");
      return;
    }

    setTemplateDraftExercises((current) => [...current, normalized]);
  };

  const handleSaveTemplate = () => {
    const normalizedName = templateDraftName.trim().toUpperCase();
    if (!normalizedName) {
      toast.error("Add a workout name first");
      return;
    }

    if (templateDraftExercises.length === 0) {
      toast.error("Add at least one exercise");
      return;
    }

    const uniqueMuscles = Array.from(new Set(templateDraftExercises.map((exercise) => exercise.muscleGroup)));
    const updated = [
      {
        name: normalizedName,
        muscles: uniqueMuscles.join(", "),
        exercises: templateDraftExercises,
      },
      ...customTemplates,
    ];

    setCustomTemplates(updated);
    localStorage.setItem("customTemplates", JSON.stringify(updated));
    setIsTemplateBuilderOpen(false);
    setTemplateDraftName("");
    setTemplateDraftExercises([]);
    toast.success(`Template ${normalizedName} added!`);
  };

  const handleStartTemplate = (template: WorkoutTemplate) => {
    startWorkout(template.name, template.exercises);
  };

  const handleFinish = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await saveWorkout(user.uid);
      toast.success("Workout saved to History!");
      navigate("/member/history");
    } catch (e) {
      toast.error("Failed to save workout. Are you offline?");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (isWorkoutActive) {
      timerRef.current = setInterval(() => tickTimer(), 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isWorkoutActive, tickTimer]);

  if (!isWorkoutActive) {
    const allTemplates = [...customTemplates, ...builtInTemplates];

    return (
      <div className="min-h-screen bg-[#F3F4F6] flex flex-col items-center justify-center px-6 gap-6">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-[#2563EB]/10 border-2 border-[#2563EB]/40 flex items-center justify-center mx-auto mb-4">
            <Timer className="w-10 h-10 text-[#2563EB]" />
          </div>
          <h1 className="font-heading text-4xl text-gray-900 tracking-wider mb-2">START WORKOUT</h1>
          <p className="text-gray-500 text-sm">Log your exercises, sets, reps and weight</p>
        </div>

        <button
          onClick={() => startWorkout()}
          className="w-full max-w-sm py-4 bg-[#2563EB] text-white font-heading text-xl rounded-2xl hover:bg-white transition-all tracking-wider shadow-lg shadow-[#2563EB]/20"
        >
          START EMPTY WORKOUT
        </button>

        <button
          onClick={openTemplateBuilder}
          className="w-full max-w-sm py-4 bg-[#FFFFFF] border border-[#2563EB]/30 text-[#2563EB] font-heading text-lg rounded-2xl hover:bg-[#2563EB]/5 transition-all tracking-wider shadow-lg shadow-[#2563EB]/10"
        >
          BUILD MULTI-EXERCISE WORKOUT
        </button>

        <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-widest text-gray-500">Quick Start - Templates</p>
            <button onClick={openTemplateBuilder} className="text-[#2563EB] hover:bg-[#2563EB]/10 p-1 rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {allTemplates.map((template, idx) => (
            <button
              key={`${template.name}-${idx}`}
              onClick={() => handleStartTemplate(template)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FFFFFF] hover:bg-[#2563EB]/10 hover:border-[#2563EB]/40 border border-[#E5E7EB] transition-all text-left group"
            >
              <div>
                <p className="text-gray-900 text-sm font-heading tracking-wider">{template.name}</p>
                <p className="text-gray-500 text-xs">{template.muscles}</p>
                <p className="text-gray-400 text-[10px] mt-1">{template.exercises.length} exercises saved</p>
              </div>
              <Plus className="w-5 h-5 text-gray-400 group-hover:text-[#2563EB]" />
            </button>
          ))}
        </div>

        {isTemplateBuilderOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="bg-white w-full sm:max-w-xl sm:rounded-3xl rounded-t-3xl max-h-[88vh] overflow-y-auto p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#2563EB] text-[10px] font-bold uppercase tracking-[0.25em]">Saved Workout</p>
                  <h2 className="font-heading text-2xl text-gray-900 tracking-wider">BUILD MULTIPLE EXERCISES</h2>
                </div>
                <button
                  onClick={() => setIsTemplateBuilderOpen(false)}
                  className="text-gray-500 hover:text-gray-900 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-gray-500">Workout Name</label>
                <input
                  value={templateDraftName}
                  onChange={(e) => setTemplateDraftName(e.target.value)}
                  placeholder="e.g. Full Body Power"
                  className="w-full bg-white border border-[#D1D5DB] rounded-xl px-4 py-3 text-gray-900 outline-none focus:border-[#2563EB] transition-colors"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-widest text-gray-500">Exercises</p>
                  <button
                    onClick={() => setShowPicker(true)}
                    className="text-[#2563EB] text-sm font-bold hover:text-gray-900 transition-colors"
                  >
                    + Add Exercise
                  </button>
                </div>

                {templateDraftExercises.length === 0 ? (
                  <div className="border border-dashed border-[#D1D5DB] rounded-2xl px-4 py-8 text-center text-gray-500 text-sm">
                    Add multiple exercises, then save this workout to start it any time.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {templateDraftExercises.map((exercise, index) => (
                      <div key={`${exercise.name}-${index}`} className="flex items-center justify-between gap-3 border border-[#E5E7EB] rounded-2xl px-4 py-3">
                        <div>
                          <p className="text-gray-900 text-sm font-heading tracking-wider">{exercise.name}</p>
                          <p className="text-gray-500 text-xs">{exercise.muscleGroup} - {exercise.equipment}</p>
                        </div>
                        <button
                          onClick={() => setTemplateDraftExercises((current) => current.filter((_, currentIndex) => currentIndex !== index))}
                          className="text-gray-500 hover:text-[#FF2D2D] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    const normalizedName = templateDraftName.trim() || "CUSTOM WORKOUT";
                    if (templateDraftExercises.length === 0) {
                      toast.error("Add at least one exercise");
                      return;
                    }
                    setIsTemplateBuilderOpen(false);
                    startWorkout(normalizedName.toUpperCase(), templateDraftExercises);
                  }}
                  className="py-3.5 bg-[#2563EB] text-white font-heading rounded-2xl shadow-lg shadow-[#2563EB]/20"
                >
                  START NOW
                </button>
                <button
                  onClick={handleSaveTemplate}
                  className="py-3.5 bg-white border border-[#D1D5DB] text-gray-900 font-heading rounded-2xl hover:border-[#2563EB] hover:text-[#2563EB] transition-all"
                >
                  SAVE WORKOUT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const totalSets = exercises.reduce((acc, e) => acc + e.sets.length, 0);
  const completedSets = exercises.reduce((acc, e) => acc + e.sets.filter((s) => s.completed).length, 0);
  const totalVolume = exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.completed).reduce((a, s) => a + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0), 0),
    0,
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-32">
      <div className="sticky top-0 z-40 bg-[#F3F4F6]/95 backdrop-blur border-b border-[#FFFFFF] px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          {editingTitle ? (
            <input
              autoFocus
              value={workoutTitle}
              onChange={(e) => setWorkoutTitle(e.target.value)}
              onBlur={() => setEditingTitle(false)}
              className="font-heading text-2xl text-gray-900 bg-transparent border-b border-[#2563EB] outline-none tracking-wider"
            />
          ) : (
            <h1
              className="font-heading text-2xl text-gray-900 tracking-wider cursor-pointer hover:text-[#2563EB] transition-colors"
              onClick={() => setEditingTitle(true)}
            >
              {workoutTitle}
            </h1>
          )}
          <button
            onClick={endWorkout}
            className="flex items-center gap-1 text-[#FF2D2D] text-sm hover:text-gray-900 transition-colors"
          >
            <X className="w-4 h-4" /> Cancel
          </button>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-[#2563EB]">
            <Timer className="w-4 h-4" />
            <span className="font-heading text-lg">{formatTime(elapsedSeconds)}</span>
          </div>
          <span className="text-gray-600">|</span>
          <span className="text-gray-500">{completedSets}/{totalSets} sets</span>
          <span className="text-gray-600">|</span>
          <span className="text-gray-500">{totalVolume.toFixed(0)} kg vol.</span>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {exercises.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <p className="text-lg mb-1">No exercises yet</p>
            <p className="text-sm">Tap "Add Exercise" below to start</p>
          </div>
        )}
        {exercises.map((ex) => (
          <ExerciseCard key={ex.id} exercise={ex} />
        ))}
      </div>

      <div className="fixed bottom-16 left-0 right-0 p-4 bg-[#F3F4F6]/95 backdrop-blur border-t border-[#FFFFFF] flex gap-3 z-20">
        <button
          onClick={() => setShowPicker(true)}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#2563EB] text-white font-heading text-lg rounded-2xl hover:bg-white transition-all tracking-wider shadow-lg shadow-[#2563EB]/20"
        >
          <Plus className="w-5 h-5" /> ADD EXERCISE
        </button>
        <button
          onClick={handleFinish}
          disabled={isSaving || exercises.length === 0}
          className="px-6 py-3.5 bg-[#FFFFFF] border border-[#D1D5DB] text-gray-900 font-heading rounded-2xl hover:border-[#2563EB] hover:text-[#2563EB] transition-all tracking-wider disabled:opacity-50"
        >
          {isSaving ? "SAVING..." : "FINISH"}
        </button>
      </div>

      {showPicker && (
        <ExercisePickerModal
          onSelect={(exercise) => {
            if (isTemplateBuilderOpen) {
              handleTemplateExerciseSelect({ ...exercise, notes: "" });
              return;
            }
            addExercise({ ...exercise, notes: "" });
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
