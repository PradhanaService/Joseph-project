import { useState, useEffect } from "react";
import { Search, X, Check, Dumbbell, Plus } from "lucide-react";
import { EXERCISE_LIBRARY, MUSCLE_GROUPS } from "../data/exerciseLibrary";

interface Props {
  onSelect: (exercise: { name: string; muscleGroup: string; equipment: string }) => void;
  onClose: () => void;
}

export default function ExercisePickerModal({ onSelect, onClose }: Props) {
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [customExercises, setCustomExercises] = useState<{name: string, muscleGroup: string, equipment: string}[]>(() => {
    const saved = localStorage.getItem("customExercises");
    return saved ? JSON.parse(saved) : [];
  });

  const handleCreateCustom = () => {
    if (!search.trim()) return;
    const newEx = { name: search.trim(), muscleGroup: selectedMuscle === "All" ? "Custom" : selectedMuscle, equipment: "Other" };
    const updated = [...customExercises, newEx];
    setCustomExercises(updated);
    localStorage.setItem("customExercises", JSON.stringify(updated));
    onSelect(newEx);
    onClose();
  };

  const allExercises = [
    ...customExercises,
    ...Object.entries(EXERCISE_LIBRARY).flatMap(([muscle, exercises]) =>
      exercises.map((ex) => ({ ...ex, muscleGroup: muscle }))
    )
  ];

  const filtered = allExercises.filter((ex) =>
    (selectedMuscle === "All" || ex.muscleGroup === selectedMuscle || (selectedMuscle === "Custom" && ex.muscleGroup === "Custom")) &&
    ex.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#FFFFFF] w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#E5E7EB]">
          <h2 className="font-heading text-2xl text-gray-900 tracking-wider">ADD EXERCISE</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises..."
              className="w-full bg-[#FFFFFF] border border-[#D1D5DB] rounded-xl pl-10 pr-4 py-3 text-gray-900 outline-none focus:border-[#2563EB] transition-colors text-sm placeholder:text-gray-600"
            />
          </div>
        </div>

        {/* Muscle Group Chips */}
        <div className="px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-hide">
          {["All", ...MUSCLE_GROUPS, "Custom"].map((m) => (
            <button
              key={m}
              onClick={() => setSelectedMuscle(m)}
              className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all ${
                selectedMuscle === m
                  ? "bg-[#2563EB] border-[#2563EB] text-white font-bold"
                  : "border-[#D1D5DB] text-gray-500 hover:border-[#2563EB]/50"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Exercise List */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
          {filtered.length === 0 && search.trim() !== "" && (
            <button
              onClick={handleCreateCustom}
              className="w-full flex items-center gap-4 p-3 rounded-xl bg-[#2563EB]/10 border border-[#2563EB]/40 hover:bg-[#2563EB]/20 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-lg bg-[#2563EB] flex items-center justify-center flex-shrink-0">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[#2563EB] text-sm font-bold truncate">Create "{search}"</p>
                <p className="text-[#2563EB]/70 text-xs">Add to your custom exercises</p>
              </div>
            </button>
          )}
          {filtered.length === 0 && search.trim() === "" && (
            <div className="text-center text-gray-500 py-12">No exercises found</div>
          )}
          {filtered.map((ex) => (
            <button
              key={`${ex.muscleGroup}-${ex.name}`}
              onClick={() => { onSelect({ name: ex.name, muscleGroup: ex.muscleGroup, equipment: ex.equipment }); onClose(); }}
              className="w-full flex items-center gap-4 p-3 rounded-xl bg-[#FFFFFF] hover:bg-[#2563EB]/10 border border-[#E5E7EB] hover:border-[#2563EB]/40 transition-all text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-[#2563EB]/10 flex items-center justify-center flex-shrink-0">
                <Dumbbell className="w-5 h-5 text-[#2563EB]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 text-sm font-medium truncate">{ex.name}</p>
                <p className="text-gray-500 text-xs">{ex.muscleGroup} · {ex.equipment}</p>
              </div>
              <Check className="w-4 h-4 text-[#2563EB] opacity-0 group-hover:opacity-100" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
