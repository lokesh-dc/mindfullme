import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Badge } from "./components/ui/badge";
import { Calendar } from "./components/ui/calendar";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import { Plus, BookOpen, Heart, TrendingUp, Edit, Trash2, Save, X } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Mood emojis with descriptions
const MOOD_OPTIONS = [
  { emoji: "😊", score: 9, label: "Joyful" },
  { emoji: "😄", score: 8, label: "Happy" },
  { emoji: "🙂", score: 7, label: "Good" },
  { emoji: "😐", score: 6, label: "Okay" },
  { emoji: "😕", score: 5, label: "Meh" },
  { emoji: "😟", score: 4, label: "Worried" },
  { emoji: "😢", score: 3, label: "Sad" },
  { emoji: "😰", score: 2, label: "Anxious" },
  { emoji: "😭", score: 1, label: "Terrible" },
];

const Navigation = ({ currentPage, setCurrentPage }) => {
  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-sage-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="h-6 w-6 text-teal-600" />
            <h1 className="text-xl font-semibold text-slate-800">MindfulMe</h1>
          </div>
          <div className="flex space-x-1">
            <Button
              variant={currentPage === "journal" ? "default" : "ghost"}
              onClick={() => setCurrentPage("journal")}
              className="flex items-center space-x-2"
            >
              <BookOpen className="h-4 w-4" />
              <span>Journal</span>
            </Button>
            <Button
              variant={currentPage === "mood" ? "default" : "ghost"}
              onClick={() => setCurrentPage("mood")}
              className="flex items-center space-x-2"
            >
              <Heart className="h-4 w-4" />
              <span>Mood</span>
            </Button>
            <Button
              variant={currentPage === "insights" ? "default" : "ghost"}
              onClick={() => setCurrentPage("insights")}
              className="flex items-center space-x-2"
            >
              <TrendingUp className="h-4 w-4" />
              <span>Insights</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const JournalEntry = ({ entry, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(entry.title);
  const [editedContent, setEditedContent] = useState(entry.content);
  const [editedMoodScore, setEditedMoodScore] = useState(entry.mood_score?.toString() || "");

  const handleSave = async () => {
    try {
      const updatedEntry = {
        title: editedTitle,
        content: editedContent,
        mood_score: editedMoodScore ? parseInt(editedMoodScore) : null,
        mood_emoji: editedMoodScore ? MOOD_OPTIONS.find(m => m.score === parseInt(editedMoodScore))?.emoji : null
      };
      
      await axios.put(`${API}/journal/${entry.id}`, updatedEntry);
      onEdit();
      setIsEditing(false);
      toast.success("Journal entry updated successfully!");
    } catch (error) {
      toast.error("Failed to update journal entry");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this entry?")) {
      try {
        await axios.delete(`${API}/journal/${entry.id}`);
        onDelete();
        toast.success("Journal entry deleted");
      } catch (error) {
        toast.error("Failed to delete journal entry");
      }
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="mb-4 hover:shadow-md transition-all duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {isEditing ? (
              <Input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="text-lg font-medium mb-2"
                placeholder="Entry title..."
              />
            ) : (
              <CardTitle className="text-lg text-slate-800">{entry.title}</CardTitle>
            )}
            <CardDescription className="flex items-center space-x-2">
              <span>{formatDate(entry.date)}</span>
              {entry.mood_emoji && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <span>{entry.mood_emoji}</span>
                  <span>{MOOD_OPTIONS.find(m => m.emoji === entry.mood_emoji)?.label}</span>
                </Badge>
              )}
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            {isEditing ? (
              <>
                <Button size="sm" onClick={handleSave} className="h-8 w-8 p-0">
                  <Save className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setIsEditing(false)} className="h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="outline" onClick={() => setIsEditing(true)} className="h-8 w-8 p-0">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={handleDelete} className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isEditing ? (
          <div className="space-y-4">
            <Textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              placeholder="How are you feeling today?"
              className="min-h-[120px] resize-none"
            />
            <Select value={editedMoodScore} onValueChange={setEditedMoodScore}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="How did you feel?" />
              </SelectTrigger>
              <SelectContent>
                {MOOD_OPTIONS.map((mood) => (
                  <SelectItem key={mood.score} value={mood.score.toString()}>
                    <div className="flex items-center space-x-2">
                      <span>{mood.emoji}</span>
                      <span>{mood.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{entry.content}</p>
        )}
      </CardContent>
    </Card>
  );
};

const JournalPage = () => {
  const [entries, setEntries] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newMoodScore, setNewMoodScore] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      const response = await axios.get(`${API}/journal`);
      setEntries(response.data);
    } catch (error) {
      toast.error("Failed to load journal entries");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error("Please fill in both title and content");
      return;
    }

    try {
      const newEntry = {
        title: newTitle,
        content: newContent,
        mood_score: newMoodScore ? parseInt(newMoodScore) : null,
        mood_emoji: newMoodScore ? MOOD_OPTIONS.find(m => m.score === parseInt(newMoodScore))?.emoji : null
      };

      await axios.post(`${API}/journal`, newEntry);
      setNewTitle("");
      setNewContent("");
      setNewMoodScore("");
      fetchEntries();
      toast.success("Journal entry saved!");
    } catch (error) {
      toast.error("Failed to save journal entry");
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded mb-4"></div>
          <div className="h-32 bg-slate-200 rounded mb-4"></div>
          <div className="h-20 bg-slate-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5" />
            <span>New Journal Entry</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              placeholder="Entry title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="text-lg"
            />
            <Textarea
              placeholder="How are you feeling today? What's on your mind?"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[120px] resize-none"
            />
            <Select value={newMoodScore} onValueChange={setNewMoodScore}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="How do you feel right now? (optional)" />
              </SelectTrigger>
              <SelectContent>
                {MOOD_OPTIONS.map((mood) => (
                  <SelectItem key={mood.score} value={mood.score.toString()}>
                    <div className="flex items-center space-x-2">
                      <span>{mood.emoji}</span>
                      <span>{mood.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" className="w-full">
              Save Entry
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-semibold text-slate-800 mb-4">Your Journal Entries</h2>
        {entries.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <BookOpen className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 text-lg">No journal entries yet.</p>
              <p className="text-slate-500">Start writing to capture your thoughts and feelings.</p>
            </CardContent>
          </Card>
        ) : (
          entries.map((entry) => (
            <JournalEntry
              key={entry.id}
              entry={entry}
              onEdit={fetchEntries}
              onDelete={fetchEntries}
            />
          ))
        )}
      </div>
    </div>
  );
};

const MoodPage = () => {
  const [todayMood, setTodayMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [notes, setNotes] = useState("");

  const fetchTodayMood = async () => {
    try {
      const response = await axios.get(`${API}/mood/today`);
      setTodayMood(response.data);
    } catch (error) {
      console.log("No mood entry for today yet");
    }
  };

  const fetchMoodHistory = async () => {
    try {
      const response = await axios.get(`${API}/mood`);
      setMoodHistory(response.data);
    } catch (error) {
      toast.error("Failed to load mood history");
    }
  };

  useEffect(() => {
    fetchTodayMood();
    fetchMoodHistory();
  }, []);

  const handleMoodSubmit = async () => {
    if (!selectedMood) {
      toast.error("Please select a mood");
      return;
    }

    try {
      const moodEntry = {
        mood_score: selectedMood.score,
        mood_emoji: selectedMood.emoji,
        notes: notes.trim() || null
      };

      await axios.post(`${API}/mood`, moodEntry);
      setSelectedMood(null);
      setNotes("");
      fetchTodayMood();
      fetchMoodHistory();
      toast.success("Mood logged successfully!");
    } catch (error) {
      toast.error("Failed to log mood");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>How are you feeling today?</CardTitle>
          <CardDescription>
            Track your daily mood to better understand your emotional patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todayMood ? (
            <div className="text-center py-6">
              <div className="text-6xl mb-4">{todayMood.mood_emoji}</div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">
                You felt {MOOD_OPTIONS.find(m => m.emoji === todayMood.mood_emoji)?.label} today
              </h3>
              {todayMood.notes && (
                <p className="text-slate-600 italic">"{todayMood.notes}"</p>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood.score}
                    onClick={() => setSelectedMood(mood)}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                      selectedMood?.score === mood.score
                        ? "border-teal-500 bg-teal-50"
                        : "border-slate-200 hover:border-teal-300"
                    }`}
                  >
                    <div className="text-3xl mb-2">{mood.emoji}</div>
                    <div className="text-sm font-medium text-slate-700">{mood.label}</div>
                  </button>
                ))}
              </div>

              {selectedMood && (
                <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-4xl mb-2">{selectedMood.emoji}</div>
                    <h3 className="text-lg font-semibold text-slate-800">
                      You're feeling {selectedMood.label}
                    </h3>
                  </div>
                  <Textarea
                    placeholder="What's making you feel this way? (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="resize-none"
                  />
                  <Button onClick={handleMoodSubmit} className="w-full">
                    Log My Mood
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {moodHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mood History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {moodHistory.slice(0, 7).map((mood, index) => (
                <div key={mood.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{mood.mood_emoji}</span>
                    <div>
                      <p className="font-medium text-slate-800">
                        {MOOD_OPTIONS.find(m => m.emoji === mood.mood_emoji)?.label}
                      </p>
                      <p className="text-sm text-slate-600">
                        {new Date(mood.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {mood.notes && (
                    <p className="text-sm text-slate-600 italic max-w-xs truncate">
                      "{mood.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const InsightsPage = () => {
  const [moodData, setMoodData] = useState([]);

  useEffect(() => {
    const fetchMoodData = async () => {
      try {
        const response = await axios.get(`${API}/mood`);
        setMoodData(response.data);
      } catch (error) {
        console.log("Failed to load mood data");
      }
    };
    fetchMoodData();
  }, []);

  const averageMood = moodData.length > 0 
    ? (moodData.reduce((sum, mood) => sum + mood.mood_score, 0) / moodData.length).toFixed(1)
    : 0;

  const moodCounts = moodData.reduce((acc, mood) => {
    const moodOption = MOOD_OPTIONS.find(m => m.emoji === mood.mood_emoji);
    if (moodOption) {
      acc[moodOption.label] = (acc[moodOption.label] || 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Your Mood Insights</CardTitle>
          <CardDescription>
            Understand your emotional patterns over time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center p-6 bg-teal-50 rounded-lg">
              <h3 className="text-2xl font-bold text-teal-800 mb-2">{averageMood}</h3>
              <p className="text-teal-600">Average Mood Score</p>
              <p className="text-sm text-slate-600 mt-1">Out of 10</p>
            </div>
            <div className="text-center p-6 bg-sage-50 rounded-lg">
              <h3 className="text-2xl font-bold text-sage-800 mb-2">{moodData.length}</h3>
              <p className="text-sage-600">Total Entries</p>
              <p className="text-sm text-slate-600 mt-1">Mood logs recorded</p>
            </div>
          </div>

          {Object.keys(moodCounts).length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-800 mb-4">Mood Distribution</h4>
              <div className="space-y-2">
                {Object.entries(moodCounts)
                  .sort(([,a], [,b]) => b - a)
                  .map(([mood, count]) => {
                    const percentage = ((count / moodData.length) * 100).toFixed(1);
                    const moodOption = MOOD_OPTIONS.find(m => m.label === mood);
                    return (
                      <div key={mood} className="flex items-center space-x-3">
                        <span className="text-xl">{moodOption?.emoji}</span>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm font-medium text-slate-700">{mood}</span>
                            <span className="text-sm text-slate-600">{count} times ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div 
                              className="bg-teal-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

function App() {
  const [currentPage, setCurrentPage] = useState("journal");

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "journal":
        return <JournalPage />;
      case "mood":
        return <MoodPage />;
      case "insights":
        return <InsightsPage />;
      default:
        return <JournalPage />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-sage-50">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      {renderCurrentPage()}
      <Toaster position="top-right" />
    </div>
  );
}

export default App;