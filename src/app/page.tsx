'use client';

import { useState, useEffect, useCallback } from 'react';
import { CookLog, CookNote, Ingredients, ScheduleTimes } from '@/types';
import {
  calculateIngredients,
  calculateSchedule,
  formatDate,
  formatTime,
} from '@/lib/calculations';
import {
  getAllCookLogs,
  saveCookLog,
  createCookLog,
  deleteCookLog,
  updateAISummary,
} from '@/lib/storage';
import ChatPanel from '@/components/ChatPanel';
import NoteInput from '@/components/NoteInput';
import LogHistory from '@/components/LogHistory';

export default function Home() {
  // Form state
  const [pizzaCount, setPizzaCount] = useState(4);
  const [includeExtra, setIncludeExtra] = useState(true);
  const [serveDate, setServeDate] = useState('');
  const [serveTime, setServeTime] = useState('17:00');

  // Calculated data
  const [ingredients, setIngredients] = useState<Ingredients | null>(null);
  const [schedule, setSchedule] = useState<ScheduleTimes | null>(null);

  // UI state
  const [showSchedule, setShowSchedule] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Cook log state
  const [cookLogs, setCookLogs] = useState<CookLog[]>([]);
  const [currentLog, setCurrentLog] = useState<CookLog | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Initialize
  useEffect(() => {
    // Set default date to 2 days from now
    const date = new Date();
    date.setDate(date.getDate() + 2);
    setServeDate(date.toISOString().split('T')[0]);

    // Load logs
    setCookLogs(getAllCookLogs());
  }, []);

  // Calculate schedule when inputs change
  const handleCalculate = useCallback(() => {
    if (pizzaCount === 0) {
      alert('Please select at least 1 pizza');
      return;
    }

    const serveDateObj = new Date(serveDate + 'T' + serveTime);
    const newIngredients = calculateIngredients(pizzaCount, includeExtra);
    const newSchedule = calculateSchedule(serveDateObj);

    setIngredients(newIngredients);
    setSchedule(newSchedule);
    setShowSchedule(true);

    // Create new cook log if none exists
    if (!currentLog) {
      const newLog = createCookLog(serveDate, serveTime, pizzaCount, includeExtra);
      newLog.status = 'in_progress';
      saveCookLog(newLog);
      setCurrentLog(newLog);
      setCookLogs(getAllCookLogs());
    }
  }, [pizzaCount, includeExtra, serveDate, serveTime, currentLog]);

  // Handle step completion
  const handleStepComplete = (stepId: string, completed: boolean) => {
    if (!currentLog) return;

    const updatedLog = {
      ...currentLog,
      completedSteps: { ...currentLog.completedSteps, [stepId]: completed },
    };
    saveCookLog(updatedLog);
    setCurrentLog(updatedLog);
  };

  // Handle measurement update
  const handleMeasurementUpdate = (measurementId: string, value: string) => {
    if (!currentLog) return;

    const updatedLog = {
      ...currentLog,
      measurements: { ...currentLog.measurements, [measurementId]: value },
    };
    saveCookLog(updatedLog);
    setCurrentLog(updatedLog);
  };

  // Add note
  const handleAddNote = (content: string, category: CookNote['category'], stepId?: string) => {
    if (!currentLog) return;

    const note: CookNote = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      content,
      category,
      stepId,
    };

    const updatedLog = {
      ...currentLog,
      notes: [...currentLog.notes, note],
    };
    saveCookLog(updatedLog);
    setCurrentLog(updatedLog);
  };

  // Generate AI summary
  const handleGenerateSummary = async () => {
    if (!currentLog) return;

    setIsSummarizing(true);
    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cookLog: currentLog }),
      });

      const data = await response.json();
      if (data.summary) {
        updateAISummary(currentLog.id, data.summary);
        setCurrentLog({ ...currentLog, aiSummary: data.summary });
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Select log from history
  const handleSelectLog = (log: CookLog) => {
    setCurrentLog(log);
    setPizzaCount(log.pizzaCount);
    setIncludeExtra(log.includeExtra);
    setServeDate(log.serveDate);
    setServeTime(log.serveTime);
    handleCalculateFromLog(log);
    setHistoryOpen(false);
  };

  const handleCalculateFromLog = (log: CookLog) => {
    const serveDateObj = new Date(log.serveDate + 'T' + log.serveTime);
    const newIngredients = calculateIngredients(log.pizzaCount, log.includeExtra);
    const newSchedule = calculateSchedule(serveDateObj);
    setIngredients(newIngredients);
    setSchedule(newSchedule);
    setShowSchedule(true);
  };

  // Create new session
  const handleNewSession = () => {
    setCurrentLog(null);
    setShowSchedule(false);
    setPizzaCount(4);
    setIncludeExtra(true);
    const date = new Date();
    date.setDate(date.getDate() + 2);
    setServeDate(date.toISOString().split('T')[0]);
    setServeTime('17:00');
    setHistoryOpen(false);
  };

  // Delete log
  const handleDeleteLog = (id: string) => {
    deleteCookLog(id);
    setCookLogs(getAllCookLogs());
    if (currentLog?.id === id) {
      handleNewSession();
    }
  };

  // Mark session complete
  const handleMarkComplete = () => {
    if (!currentLog) return;
    const updatedLog = { ...currentLog, status: 'completed' as const };
    saveCookLog(updatedLog);
    setCurrentLog(updatedLog);
    setCookLogs(getAllCookLogs());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">EIGENSTATE Pizza</h1>
            <p className="text-sm text-gray-500">32-Hour pH-Stabilized Production System</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setHistoryOpen(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              History
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              AI Chat
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Input Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 border-2 border-blue-500">
          <h2 className="text-lg font-semibold mb-4">Cook Setup</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of Pizzas
              </label>
              <select
                value={pizzaCount}
                onChange={e => setPizzaCount(parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {Array.from({ length: 100 }, (_, i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pb-2">
              <input
                type="checkbox"
                id="extra"
                checked={includeExtra}
                onChange={e => setIncludeExtra(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="extra" className="text-sm">Add 5% backup</label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serve Date
              </label>
              <input
                type="date"
                value={serveDate}
                onChange={e => setServeDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Serve Time
              </label>
              <input
                type="time"
                value={serveTime}
                onChange={e => setServeTime(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleCalculate}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Calculate Schedule
            </button>
          </div>
        </div>

        {/* Current Session Info */}
        {currentLog && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-green-800">Active Session</h3>
                <p className="text-sm text-green-700">
                  {currentLog.pizzaCount} pizzas | {formatDate(new Date(currentLog.serveDate + 'T' + currentLog.serveTime))}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  {Object.values(currentLog.completedSteps).filter(Boolean).length} / 29 steps complete | {currentLog.notes.length} notes
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleGenerateSummary}
                  disabled={isSummarizing}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSummarizing ? 'Generating...' : 'AI Summary'}
                </button>
                {currentLog.status !== 'completed' && (
                  <button
                    onClick={handleMarkComplete}
                    className="px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
            {currentLog.aiSummary && (
              <div className="mt-3 p-3 bg-white rounded-lg text-sm text-gray-700">
                <p className="font-medium text-gray-900 mb-1">AI Summary:</p>
                <p className="whitespace-pre-wrap">{currentLog.aiSummary}</p>
              </div>
            )}
          </div>
        )}

        {/* General Notes Section */}
        {currentLog && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Session Notes</h3>
            <NoteInput onAddNote={handleAddNote} />
            {currentLog.notes.length > 0 && (
              <div className="mt-4 space-y-2">
                {currentLog.notes.map(note => (
                  <div
                    key={note.id}
                    className={`p-3 rounded-lg text-sm ${
                      note.category === 'issue' ? 'bg-red-50 border border-red-200' :
                      note.category === 'success' ? 'bg-green-50 border border-green-200' :
                      note.category === 'adjustment' ? 'bg-yellow-50 border border-yellow-200' :
                      note.category === 'observation' ? 'bg-blue-50 border border-blue-200' :
                      'bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                        note.category === 'issue' ? 'bg-red-200 text-red-800' :
                        note.category === 'success' ? 'bg-green-200 text-green-800' :
                        note.category === 'adjustment' ? 'bg-yellow-200 text-yellow-800' :
                        note.category === 'observation' ? 'bg-blue-200 text-blue-800' :
                        'bg-gray-200 text-gray-800'
                      }`}>
                        {note.category}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(note.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1">{note.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Schedule Summary */}
        {showSchedule && schedule && ingredients && (
          <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-green-800 mb-4">Your Pizza Production Schedule</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <p><span className="font-medium">Total dough balls:</span> <span className="text-blue-600 font-bold">{ingredients.totalBalls}</span> ({pizzaCount} pizzas + {ingredients.extraBalls} backup)</p>
                <p><span className="font-medium">Total dough weight:</span> <span className="text-blue-600 font-bold">{ingredients.totalDough}g</span></p>
                <p><span className="font-medium">Sauce cans:</span> <span className="text-blue-600 font-bold">{ingredients.sauceCans}</span> ({ingredients.saucePortions} portions)</p>
                <p><span className="font-medium">Garlic cubes:</span> <span className="text-blue-600 font-bold">{ingredients.garlicCubes}</span></p>
              </div>
              <div className="space-y-2">
                <p><span className="font-medium">Start Poolish:</span> <span className="text-green-700 font-bold">{formatDate(schedule.poolishTime)} {formatTime(schedule.poolishTime)}</span></p>
                <p><span className="font-medium">Mix Dough:</span> <span className="text-green-700 font-bold">{formatDate(schedule.mixingTime)} {formatTime(schedule.mixingTime)}</span></p>
                <p><span className="font-medium">Shape & Fridge:</span> <span className="text-green-700 font-bold">{formatDate(schedule.shapingTime)} {formatTime(schedule.shapingTime)}</span></p>
                <p><span className="font-medium">Ready to Serve:</span> <span className="text-green-700 font-bold">{formatDate(schedule.serveDate)} {formatTime(schedule.serveDate)}</span></p>
              </div>
            </div>
          </div>
        )}

        {/* Recipe Steps */}
        {showSchedule && schedule && ingredients && (
          <div className="space-y-6">
            {/* Poolish Section */}
            <StepSection
              title={`${formatDate(schedule.poolishTime)} ${formatTime(schedule.poolishTime)} - Poolish Production`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-yellow-800 mb-2">Poolish Ingredients (100% Hydration)</h4>
                <CheckboxItem
                  id="flour1"
                  label={`King Arthur 00 Pizza Flour: ${ingredients.poolishFlour}g`}
                  checked={currentLog?.completedSteps['flour1'] || false}
                  onChange={c => handleStepComplete('flour1', c)}
                />
                <CheckboxItem
                  id="water1"
                  label={`Water: ${ingredients.poolishWater}g at 65°F`}
                  checked={currentLog?.completedSteps['water1'] || false}
                  onChange={c => handleStepComplete('water1', c)}
                  measurement={{
                    label: 'Actual temp:',
                    value: currentLog?.measurements['water1_temp'] || '',
                    onChange: v => handleMeasurementUpdate('water1_temp', v),
                  }}
                />
                <CheckboxItem
                  id="yeast1"
                  label={`Instant yeast: ${ingredients.poolishYeast}g`}
                  checked={currentLog?.completedSteps['yeast1'] || false}
                  onChange={c => handleStepComplete('yeast1', c)}
                />
              </div>

              <StepGroup
                number={1}
                title="Container Setup"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="containersetup"
                  label="Place 1-quart container on scale, zero it"
                  checked={currentLog?.completedSteps['containersetup'] || false}
                  onChange={c => handleStepComplete('containersetup', c)}
                />
              </StepGroup>

              <StepGroup
                number={2}
                title="Water Temperature Critical Check"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-2">
                  <strong>Why 65°F:</strong> Controls King Arthur&apos;s active enzymes while maintaining flavor
                </div>
                <CheckboxItem
                  id="watertemp1"
                  label="Measure water temp (must be 63-67°F, ideal 65°F)"
                  checked={currentLog?.completedSteps['watertemp1'] || false}
                  onChange={c => handleStepComplete('watertemp1', c)}
                />
              </StepGroup>

              <StepGroup
                number={3}
                title="Yeast Dissolution"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="yeastfirst"
                  label="Add yeast to empty container"
                  checked={currentLog?.completedSteps['yeastfirst'] || false}
                  onChange={c => handleStepComplete('yeastfirst', c)}
                />
                <CheckboxItem
                  id="wateradd"
                  label={`Pour ${ingredients.poolishWater}g water over yeast`}
                  checked={currentLog?.completedSteps['wateradd'] || false}
                  onChange={c => handleStepComplete('wateradd', c)}
                />
                <CheckboxItem
                  id="whisk30"
                  label="Whisk exactly 30 seconds until no specks visible"
                  checked={currentLog?.completedSteps['whisk30'] || false}
                  onChange={c => handleStepComplete('whisk30', c)}
                />
              </StepGroup>

              <StepGroup
                number={4}
                title="Flour Addition & Mixing"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="floursift"
                  label="SIFT flour before adding (prevents lumps)"
                  checked={currentLog?.completedSteps['floursift'] || false}
                  onChange={c => handleStepComplete('floursift', c)}
                />
                <CheckboxItem
                  id="flouradded"
                  label="Add flour, mix with fork 60 seconds"
                  checked={currentLog?.completedSteps['flouradded'] || false}
                  onChange={c => handleStepComplete('flouradded', c)}
                />
                <CheckboxItem
                  id="consistency1"
                  label="Consistency check: Should look like thick pancake batter"
                  checked={currentLog?.completedSteps['consistency1'] || false}
                  onChange={c => handleStepComplete('consistency1', c)}
                />
              </StepGroup>

              <StepGroup
                number={5}
                title="Double Plastic Wrap Seal"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="plastic1"
                  label="First plastic wrap - direct contact with surface"
                  checked={currentLog?.completedSteps['plastic1'] || false}
                  onChange={c => handleStepComplete('plastic1', c)}
                />
                <CheckboxItem
                  id="plastic2"
                  label="Second plastic wrap - 2 inches above first"
                  checked={currentLog?.completedSteps['plastic2'] || false}
                  onChange={c => handleStepComplete('plastic2', c)}
                />
                <CheckboxItem
                  id="lid"
                  label="Secure lid on container"
                  checked={currentLog?.completedSteps['lid'] || false}
                  onChange={c => handleStepComplete('lid', c)}
                />
              </StepGroup>

              <StepGroup
                number={6}
                title="Mark Rise Level"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="marklevel"
                  label="Mark current poolish level with masking tape"
                  checked={currentLog?.completedSteps['marklevel'] || false}
                  onChange={c => handleStepComplete('marklevel', c)}
                />
              </StepGroup>

              <StepGroup
                number={7}
                title="Fermentation Environment"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="roomtemp1"
                  label="Place in room temperature area (70-75°F)"
                  checked={currentLog?.completedSteps['roomtemp1'] || false}
                  onChange={c => handleStepComplete('roomtemp1', c)}
                />
                <CheckboxItem
                  id="recordtime"
                  label="Record start time"
                  checked={currentLog?.completedSteps['recordtime'] || false}
                  onChange={c => handleStepComplete('recordtime', c)}
                  measurement={{
                    label: 'Time:',
                    value: currentLog?.measurements['recordtime_value'] || '',
                    onChange: v => handleMeasurementUpdate('recordtime_value', v),
                  }}
                />
              </StepGroup>
            </StepSection>

            {/* Final Dough Section */}
            <StepSection
              title={`${formatDate(schedule.mixingTime)} ${formatTime(schedule.mixingTime)} - Final Dough Production`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-yellow-800 mb-2">Final Dough Ingredients</h4>
                <CheckboxItem
                  id="poolish"
                  label={`All poolish: ${ingredients.totalPoolish}g`}
                  checked={currentLog?.completedSteps['poolish'] || false}
                  onChange={c => handleStepComplete('poolish', c)}
                />
                <CheckboxItem
                  id="flour2"
                  label={`King Arthur 00: ${ingredients.mainFlour}g`}
                  checked={currentLog?.completedSteps['flour2'] || false}
                  onChange={c => handleStepComplete('flour2', c)}
                />
                <CheckboxItem
                  id="water2"
                  label={`Water: ${ingredients.mainWater}g at 62°F`}
                  checked={currentLog?.completedSteps['water2'] || false}
                  onChange={c => handleStepComplete('water2', c)}
                  measurement={{
                    label: 'Actual:',
                    value: currentLog?.measurements['water2_temp'] || '',
                    onChange: v => handleMeasurementUpdate('water2_temp', v),
                  }}
                />
                <CheckboxItem
                  id="salt2"
                  label={`Fine sea salt: ${ingredients.salt}g`}
                  checked={currentLog?.completedSteps['salt2'] || false}
                  onChange={c => handleStepComplete('salt2', c)}
                />
                <CheckboxItem
                  id="yeast2"
                  label={`Instant yeast: ${ingredients.mainYeast}g`}
                  checked={currentLog?.completedSteps['yeast2'] || false}
                  onChange={c => handleStepComplete('yeast2', c)}
                />
                <CheckboxItem
                  id="oil"
                  label={`Olive oil: ${ingredients.oil}g`}
                  checked={currentLog?.completedSteps['oil'] || false}
                  onChange={c => handleStepComplete('oil', c)}
                />
              </div>

              <StepGroup
                number={8}
                title="Poolish Quality Check"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-2">
                  Should be doubled, dome slightly collapsed, sweet yeasty smell
                </div>
                <CheckboxItem
                  id="poolishcheck"
                  label="Poolish passes all quality checks"
                  checked={currentLog?.completedSteps['poolishcheck'] || false}
                  onChange={c => handleStepComplete('poolishcheck', c)}
                />
                <CheckboxItem
                  id="poolishph"
                  label="pH Check: Should be 5.34 (±0.05)"
                  checked={currentLog?.completedSteps['poolishph'] || false}
                  onChange={c => handleStepComplete('poolishph', c)}
                  measurement={{
                    label: 'pH:',
                    value: currentLog?.measurements['poolishph_value'] || '',
                    onChange: v => handleMeasurementUpdate('poolishph_value', v),
                    placeholder: '5.34',
                  }}
                />
              </StepGroup>

              <StepGroup
                number={9}
                title="Water Temperature"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="watertemp2"
                  label="Confirm water is 60-64°F (ideal 62°F)"
                  checked={currentLog?.completedSteps['watertemp2'] || false}
                  onChange={c => handleStepComplete('watertemp2', c)}
                />
              </StepGroup>

              <StepGroup
                number={10}
                title="Mixing Sequence"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="bowlsetup"
                  label="Large bowl on scale, zeroed"
                  checked={currentLog?.completedSteps['bowlsetup'] || false}
                  onChange={c => handleStepComplete('bowlsetup', c)}
                />
                <CheckboxItem
                  id="addpoolish"
                  label="Add all poolish (scrape completely)"
                  checked={currentLog?.completedSteps['addpoolish'] || false}
                  onChange={c => handleStepComplete('addpoolish', c)}
                />
                <CheckboxItem
                  id="addwater2"
                  label={`Add ${ingredients.mainWater}g water`}
                  checked={currentLog?.completedSteps['addwater2'] || false}
                  onChange={c => handleStepComplete('addwater2', c)}
                />
                <CheckboxItem
                  id="mixpoolishwater"
                  label="Mix poolish and water until uniform (30 sec)"
                  checked={currentLog?.completedSteps['mixpoolishwater'] || false}
                  onChange={c => handleStepComplete('mixpoolishwater', c)}
                />
                <CheckboxItem
                  id="addflour2"
                  label={`Add ${ingredients.mainFlour}g flour (SIFTED)`}
                  checked={currentLog?.completedSteps['addflour2'] || false}
                  onChange={c => handleStepComplete('addflour2', c)}
                />
                <CheckboxItem
                  id="roughmix"
                  label="Mix to shaggy mass (60 sec)"
                  checked={currentLog?.completedSteps['roughmix'] || false}
                  onChange={c => handleStepComplete('roughmix', c)}
                />
              </StepGroup>

              <StepGroup
                number={11}
                title="Autolyse (20 min rest)"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="cover1"
                  label="Cover with damp towel"
                  checked={currentLog?.completedSteps['cover1'] || false}
                  onChange={c => handleStepComplete('cover1', c)}
                />
                <CheckboxItem
                  id="autolyse"
                  label="Rest 20 minutes"
                  checked={currentLog?.completedSteps['autolyse'] || false}
                  onChange={c => handleStepComplete('autolyse', c)}
                  measurement={{
                    label: 'Start:',
                    value: currentLog?.measurements['autolyse_start'] || '',
                    onChange: v => handleMeasurementUpdate('autolyse_start', v),
                  }}
                />
              </StepGroup>

              <StepGroup
                number={12}
                title="Add Salt and Yeast"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="addsalt"
                  label={`Sprinkle ${ingredients.salt}g salt evenly`}
                  checked={currentLog?.completedSteps['addsalt'] || false}
                  onChange={c => handleStepComplete('addsalt', c)}
                />
                <CheckboxItem
                  id="addyeast2"
                  label={`Sprinkle ${ingredients.mainYeast}g yeast`}
                  checked={currentLog?.completedSteps['addyeast2'] || false}
                  onChange={c => handleStepComplete('addyeast2', c)}
                />
                <CheckboxItem
                  id="pincer"
                  label="Pincer method: Cut through dough 20 times"
                  checked={currentLog?.completedSteps['pincer'] || false}
                  onChange={c => handleStepComplete('pincer', c)}
                />
                <CheckboxItem
                  id="knead1"
                  label="Knead in bowl 2 minutes"
                  checked={currentLog?.completedSteps['knead1'] || false}
                  onChange={c => handleStepComplete('knead1', c)}
                />
              </StepGroup>

              <StepGroup
                number={13}
                title="Oil Integration"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="addoil"
                  label={`Pour ${ingredients.oil}g oil over dough`}
                  checked={currentLog?.completedSteps['addoil'] || false}
                  onChange={c => handleStepComplete('addoil', c)}
                />
                <CheckboxItem
                  id="kneadoil"
                  label="Knead 3-4 minutes until oil absorbed"
                  checked={currentLog?.completedSteps['kneadoil'] || false}
                  onChange={c => handleStepComplete('kneadoil', c)}
                />
                <CheckboxItem
                  id="windowpane"
                  label="Window pane test: Forms translucent membrane"
                  checked={currentLog?.completedSteps['windowpane'] || false}
                  onChange={c => handleStepComplete('windowpane', c)}
                />
              </StepGroup>
            </StepSection>

            {/* Bulk Fermentation Section */}
            <StepSection
              title="Bulk Fermentation (2 Hour Target)"
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-4">
                <strong>pH-STABILIZED SYSTEM:</strong> Maintains pH 5.5-5.6 for 72-96 hour stability
              </div>

              <StepGroup
                number={14}
                title="Transfer to Oiled Container"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="oilcontainer"
                  label={`Oil container with ${ingredients.containerOil}g oil`}
                  checked={currentLog?.completedSteps['oilcontainer'] || false}
                  onChange={c => handleStepComplete('oilcontainer', c)}
                />
                <CheckboxItem
                  id="transfer"
                  label="Transfer dough, form rough ball"
                  checked={currentLog?.completedSteps['transfer'] || false}
                  onChange={c => handleStepComplete('transfer', c)}
                />
                <CheckboxItem
                  id="mark2"
                  label="Mark current level (expect 50-60% rise)"
                  checked={currentLog?.completedSteps['mark2'] || false}
                  onChange={c => handleStepComplete('mark2', c)}
                />
                <CheckboxItem
                  id="temp1"
                  label="Place in 66°F environment"
                  checked={currentLog?.completedSteps['temp1'] || false}
                  onChange={c => handleStepComplete('temp1', c)}
                  measurement={{
                    label: 'Temp:',
                    value: currentLog?.measurements['temp1_value'] || '',
                    onChange: v => handleMeasurementUpdate('temp1_value', v),
                    placeholder: '66°F',
                  }}
                />
              </StepGroup>

              <StepGroup
                number={15}
                title={`First Fold (${formatTime(schedule.firstFoldTime)})`}
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="fold1"
                  label="Perform 4 coil folds at 30 minutes"
                  checked={currentLog?.completedSteps['fold1'] || false}
                  onChange={c => handleStepComplete('fold1', c)}
                  measurement={{
                    label: 'Time:',
                    value: currentLog?.measurements['fold1_time'] || '',
                    onChange: v => handleMeasurementUpdate('fold1_time', v),
                  }}
                />
              </StepGroup>

              <StepGroup
                number={16}
                title={`Second Fold (${formatTime(schedule.secondFoldTime)})`}
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="fold2"
                  label="Perform 4 coil folds at 60 minutes"
                  checked={currentLog?.completedSteps['fold2'] || false}
                  onChange={c => handleStepComplete('fold2', c)}
                  measurement={{
                    label: 'Time:',
                    value: currentLog?.measurements['fold2_time'] || '',
                    onChange: v => handleMeasurementUpdate('fold2_time', v),
                  }}
                />
                <CheckboxItem
                  id="risecheck"
                  label="Check rise (should be 20-25% now)"
                  checked={currentLog?.completedSteps['risecheck'] || false}
                  onChange={c => handleStepComplete('risecheck', c)}
                />
              </StepGroup>

              <StepGroup
                number={17}
                title={`Final Bulk Rise (${formatTime(schedule.bulkEndTime)})`}
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="bulkrest"
                  label="Rest untouched for 60 minutes"
                  checked={currentLog?.completedSteps['bulkrest'] || false}
                  onChange={c => handleStepComplete('bulkrest', c)}
                  measurement={{
                    label: 'End:',
                    value: currentLog?.measurements['bulkrest_end'] || '',
                    onChange: v => handleMeasurementUpdate('bulkrest_end', v),
                  }}
                />
                <CheckboxItem
                  id="finalrise"
                  label="Verify 50-60% rise before proceeding"
                  checked={currentLog?.completedSteps['finalrise'] || false}
                  onChange={c => handleStepComplete('finalrise', c)}
                />
              </StepGroup>
            </StepSection>

            {/* Division & Cold Fermentation */}
            <StepSection
              title={`${formatDate(schedule.shapingTime)} ${formatTime(schedule.shapingTime)} - Division & Cold Fermentation`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <StepGroup
                number={18}
                title="Prepare Shaping Station"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="flourstation"
                  label="Lightly flour work surface"
                  checked={currentLog?.completedSteps['flourstation'] || false}
                  onChange={c => handleStepComplete('flourstation', c)}
                />
                <CheckboxItem
                  id="prepcontainers"
                  label="Oil individual containers"
                  checked={currentLog?.completedSteps['prepcontainers'] || false}
                  onChange={c => handleStepComplete('prepcontainers', c)}
                />
                <CheckboxItem
                  id="scale3"
                  label="Set up scale, dough scraper ready"
                  checked={currentLog?.completedSteps['scale3'] || false}
                  onChange={c => handleStepComplete('scale3', c)}
                />
              </StepGroup>

              <StepGroup
                number={19}
                title={`Division (${ingredients.totalBalls} × 260g balls)`}
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-purple-50 p-3 rounded text-xs text-purple-800 mb-2">
                  Each ball must be 260g ±2g. Use scale for accuracy.
                </div>
                {Array.from({ length: ingredients.totalBalls }, (_, i) => (
                  <CheckboxItem
                    key={`ball${i + 1}`}
                    id={`ball${i + 1}`}
                    label={`Ball ${i + 1} - target 260g`}
                    checked={currentLog?.completedSteps[`ball${i + 1}`] || false}
                    onChange={c => handleStepComplete(`ball${i + 1}`, c)}
                    measurement={{
                      label: 'Actual:',
                      value: currentLog?.measurements[`ball${i + 1}_weight`] || '',
                      onChange: v => handleMeasurementUpdate(`ball${i + 1}_weight`, v),
                      placeholder: '260g',
                    }}
                  />
                ))}
              </StepGroup>

              <StepGroup
                number={20}
                title="Shaping Technique (25 Rotations)"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-purple-50 p-3 rounded text-xs text-purple-800 mb-2">
                  EXACTLY 25 rotations with C-shaped hand technique
                </div>
                {Array.from({ length: ingredients.totalBalls }, (_, i) => (
                  <CheckboxItem
                    key={`shape${i + 1}`}
                    id={`shape${i + 1}`}
                    label={`Ball ${i + 1} shaped - 25 rotations, tight seam`}
                    checked={currentLog?.completedSteps[`shape${i + 1}`] || false}
                    onChange={c => handleStepComplete(`shape${i + 1}`, c)}
                  />
                ))}
              </StepGroup>

              <StepGroup
                number={21}
                title="Cold Fermentation Setup"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="placeballs"
                  label="Place shaped balls in oiled containers"
                  checked={currentLog?.completedSteps['placeballs'] || false}
                  onChange={c => handleStepComplete('placeballs', c)}
                />
                <CheckboxItem
                  id="cover2"
                  label="Cover tightly with plastic wrap"
                  checked={currentLog?.completedSteps['cover2'] || false}
                  onChange={c => handleStepComplete('cover2', c)}
                />
                <CheckboxItem
                  id="fridge"
                  label="Place in fridge (37-40°F)"
                  checked={currentLog?.completedSteps['fridge'] || false}
                  onChange={c => handleStepComplete('fridge', c)}
                  measurement={{
                    label: 'Time in:',
                    value: currentLog?.measurements['fridge_time'] || '',
                    onChange: v => handleMeasurementUpdate('fridge_time', v),
                  }}
                />
              </StepGroup>
            </StepSection>

            {/* Garlic Cubes Section */}
            <StepSection
              title={`${formatDate(schedule.garlicCubeTime)} ${formatTime(schedule.garlicCubeTime)} - Garlic Cube Production`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-yellow-800 mb-2">Garlic Paste Ingredients</h4>
                <CheckboxItem
                  id="garliccloves"
                  label={`Fresh garlic cloves: ${ingredients.garlicCloves} (${ingredients.garlicTotal}g)`}
                  checked={currentLog?.completedSteps['garliccloves'] || false}
                  onChange={c => handleStepComplete('garliccloves', c)}
                />
                <CheckboxItem
                  id="garlicoil"
                  label={`Neutral oil: ${ingredients.garlicOil}g`}
                  checked={currentLog?.completedSteps['garlicoil'] || false}
                  onChange={c => handleStepComplete('garlicoil', c)}
                />
                <CheckboxItem
                  id="garlicsalt"
                  label={`Fine salt: ${ingredients.garlicSalt}g`}
                  checked={currentLog?.completedSteps['garlicsalt'] || false}
                  onChange={c => handleStepComplete('garlicsalt', c)}
                />
              </div>

              <StepGroup
                number={22}
                title="Portioning & Freezing"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-2">
                  6g per cube | {ingredients.garlicCubes} cubes total (includes 25% backup)
                </div>
                <CheckboxItem
                  id="portion6g"
                  label="Fill ice cube tray, 6g per compartment"
                  checked={currentLog?.completedSteps['portion6g'] || false}
                  onChange={c => handleStepComplete('portion6g', c)}
                />
                <CheckboxItem
                  id="freezer"
                  label="Place in freezer"
                  checked={currentLog?.completedSteps['freezer'] || false}
                  onChange={c => handleStepComplete('freezer', c)}
                  measurement={{
                    label: 'Time in:',
                    value: currentLog?.measurements['freezer_time'] || '',
                    onChange: v => handleMeasurementUpdate('freezer_time', v),
                  }}
                />
              </StepGroup>
            </StepSection>

            {/* Sauce Production */}
            <StepSection
              title={`${formatDate(schedule.sauceTime)} ${formatTime(schedule.sauceTime)} - Sauce Production`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-yellow-800 mb-2">
                  Sauce Batch ({ingredients.sauceCans} × 800g can{ingredients.sauceCans > 1 ? 's' : ''} = {ingredients.saucePortions} portions)
                </h4>
                <CheckboxItem
                  id="tomatoes"
                  label={`San Marzano tomatoes DOP: ${ingredients.sauceCans} × 800g`}
                  checked={currentLog?.completedSteps['tomatoes'] || false}
                  onChange={c => handleStepComplete('tomatoes', c)}
                />
                <CheckboxItem
                  id="saucesalt"
                  label={`Fine sea salt: ${ingredients.sauceSalt}g`}
                  checked={currentLog?.completedSteps['saucesalt'] || false}
                  onChange={c => handleStepComplete('saucesalt', c)}
                />
                <CheckboxItem
                  id="kombu"
                  label={`Kombu powder: ${ingredients.sauceKombu}g`}
                  checked={currentLog?.completedSteps['kombu'] || false}
                  onChange={c => handleStepComplete('kombu', c)}
                />
                <CheckboxItem
                  id="shiitake"
                  label={`Shiitake powder: ${ingredients.sauceShiitake}g`}
                  checked={currentLog?.completedSteps['shiitake'] || false}
                  onChange={c => handleStepComplete('shiitake', c)}
                />
                <CheckboxItem
                  id="bakingsoda"
                  label={`Baking soda: ${ingredients.sauceBakingSoda}g`}
                  checked={currentLog?.completedSteps['bakingsoda'] || false}
                  onChange={c => handleStepComplete('bakingsoda', c)}
                />
                <CheckboxItem
                  id="saucebasil"
                  label={`Fresh basil: ${ingredients.sauceBasil}g`}
                  checked={currentLog?.completedSteps['saucebasil'] || false}
                  onChange={c => handleStepComplete('saucebasil', c)}
                />
              </div>

              <StepGroup
                number={23}
                title="Tomato Preparation"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="emptycans"
                  label={`Empty ${ingredients.sauceCans} can${ingredients.sauceCans > 1 ? 's' : ''} with juice into bowl`}
                  checked={currentLog?.completedSteps['emptycans'] || false}
                  onChange={c => handleStepComplete('emptycans', c)}
                />
                <CheckboxItem
                  id="handcrush"
                  label="Hand crush all tomatoes to 1cm pieces"
                  checked={currentLog?.completedSteps['handcrush'] || false}
                  onChange={c => handleStepComplete('handcrush', c)}
                  measurement={{
                    label: 'Time:',
                    value: currentLog?.measurements['handcrush_time'] || '',
                    onChange: v => handleMeasurementUpdate('handcrush_time', v),
                    placeholder: '3-4min',
                  }}
                />
              </StepGroup>

              <StepGroup
                number={24}
                title="Sauce Assembly"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="addumami"
                  label="Add kombu & shiitake powders, mix well"
                  checked={currentLog?.completedSteps['addumami'] || false}
                  onChange={c => handleStepComplete('addumami', c)}
                />
                <CheckboxItem
                  id="addseasoning"
                  label="Add salt & baking soda"
                  checked={currentLog?.completedSteps['addseasoning'] || false}
                  onChange={c => handleStepComplete('addseasoning', c)}
                />
                <CheckboxItem
                  id="mix10"
                  label="Mix exactly 10 times clockwise"
                  checked={currentLog?.completedSteps['mix10'] || false}
                  onChange={c => handleStepComplete('mix10', c)}
                />
                <CheckboxItem
                  id="rest30"
                  label="Rest 30 minutes uncovered"
                  checked={currentLog?.completedSteps['rest30'] || false}
                  onChange={c => handleStepComplete('rest30', c)}
                  measurement={{
                    label: 'Start:',
                    value: currentLog?.measurements['rest30_start'] || '',
                    onChange: v => handleMeasurementUpdate('rest30_start', v),
                  }}
                />
              </StepGroup>

              <StepGroup
                number={25}
                title="Final Basil & Portioning"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="tearbasil"
                  label="Tear basil leaves, fold in gently"
                  checked={currentLog?.completedSteps['tearbasil'] || false}
                  onChange={c => handleStepComplete('tearbasil', c)}
                />
                <CheckboxItem
                  id="portion95g"
                  label={`Portion into ${ingredients.saucePortionSize}g servings (${ingredients.saucePortions} portions)`}
                  checked={currentLog?.completedSteps['portion95g'] || false}
                  onChange={c => handleStepComplete('portion95g', c)}
                />
                <CheckboxItem
                  id="nogarlic"
                  label="NO garlic added yet (added per pizza at service)"
                  checked={currentLog?.completedSteps['nogarlic'] || false}
                  onChange={c => handleStepComplete('nogarlic', c)}
                />
              </StepGroup>
            </StepSection>

            {/* Service Day */}
            <StepSection
              title={`${formatDate(schedule.temperTime)} ${formatTime(schedule.temperTime)} - Service Day`}
              currentLog={currentLog}
              onStepComplete={handleStepComplete}
              onMeasurementUpdate={handleMeasurementUpdate}
              onAddNote={handleAddNote}
            >
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-yellow-800 mb-2">Cheese Per Pizza</h4>
                <p className="text-sm">Low-moisture mozzarella: {ingredients.lowMoistureMozz}g</p>
                <p className="text-sm">Fresh mozzarella: {ingredients.freshMozz}g</p>
              </div>

              <StepGroup
                number={26}
                title="Remove from Refrigeration"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="removefridge"
                  label="Remove all dough balls from fridge"
                  checked={currentLog?.completedSteps['removefridge'] || false}
                  onChange={c => handleStepComplete('removefridge', c)}
                  measurement={{
                    label: 'Time out:',
                    value: currentLog?.measurements['removefridge_time'] || '',
                    onChange: v => handleMeasurementUpdate('removefridge_time', v),
                  }}
                />
                <CheckboxItem
                  id="coverroom"
                  label="Keep covered (prevents drying)"
                  checked={currentLog?.completedSteps['coverroom'] || false}
                  onChange={c => handleStepComplete('coverroom', c)}
                />
              </StepGroup>

              <StepGroup
                number={27}
                title="Oven Preparation"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <CheckboxItem
                  id="ovenon"
                  label="Turn oven to maximum (500-550°F)"
                  checked={currentLog?.completedSteps['ovenon'] || false}
                  onChange={c => handleStepComplete('ovenon', c)}
                />
                <CheckboxItem
                  id="steelposition"
                  label="Steel/stone on second-highest rack"
                  checked={currentLog?.completedSteps['steelposition'] || false}
                  onChange={c => handleStepComplete('steelposition', c)}
                />
                <CheckboxItem
                  id="preheat45"
                  label="Preheat minimum 45 minutes"
                  checked={currentLog?.completedSteps['preheat45'] || false}
                  onChange={c => handleStepComplete('preheat45', c)}
                  measurement={{
                    label: 'Start:',
                    value: currentLog?.measurements['preheat45_start'] || '',
                    onChange: v => handleMeasurementUpdate('preheat45_start', v),
                  }}
                />
              </StepGroup>

              <StepGroup
                number={28}
                title="Assembly Process"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-2">
                  Layer order: Basil under sauce → 95g sauce + garlic cube → Low-moisture mozz → Fresh mozz
                </div>
                <CheckboxItem
                  id="stretch"
                  label="Stretch to 13.5 inches"
                  checked={currentLog?.completedSteps['stretch'] || false}
                  onChange={c => handleStepComplete('stretch', c)}
                />
                <CheckboxItem
                  id="assembly"
                  label="Apply layers in exact order"
                  checked={currentLog?.completedSteps['assembly'] || false}
                  onChange={c => handleStepComplete('assembly', c)}
                />
              </StepGroup>

              <StepGroup
                number={29}
                title="Baking & Finishing"
                currentLog={currentLog}
                onStepComplete={handleStepComplete}
                onAddNote={handleAddNote}
              >
                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800 mb-2">
                  Finishing: Parmigiano → EVOO → Maldon on crust → Fresh basil
                </div>
                <CheckboxItem
                  id="bake"
                  label="Bake 6-8 minutes until leopard spotted"
                  checked={currentLog?.completedSteps['bake'] || false}
                  onChange={c => handleStepComplete('bake', c)}
                />
                <CheckboxItem
                  id="finish"
                  label="Apply all finishing elements"
                  checked={currentLog?.completedSteps['finish'] || false}
                  onChange={c => handleStepComplete('finish', c)}
                />
              </StepGroup>
            </StepSection>
          </div>
        )}
      </main>

      {/* Panels */}
      <ChatPanel cookLog={currentLog} isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      <LogHistory
        logs={cookLogs}
        currentLogId={currentLog?.id || null}
        onSelectLog={handleSelectLog}
        onDeleteLog={handleDeleteLog}
        onNewLog={handleNewSession}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />
    </div>
  );
}

// Helper Components

interface StepSectionProps {
  title: string;
  children: React.ReactNode;
  currentLog: CookLog | null;
  onStepComplete: (id: string, completed: boolean) => void;
  onMeasurementUpdate: (id: string, value: string) => void;
  onAddNote: (content: string, category: CookNote['category'], stepId?: string) => void;
}

function StepSection({ title, children }: StepSectionProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="bg-gray-100 px-6 py-4 border-b-2 border-blue-500">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

interface StepGroupProps {
  number: number;
  title: string;
  children: React.ReactNode;
  currentLog: CookLog | null;
  onStepComplete: (id: string, completed: boolean) => void;
  onAddNote: (content: string, category: CookNote['category'], stepId?: string) => void;
}

function StepGroup({ number, title, children, onAddNote }: StepGroupProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 mb-4">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-medium text-gray-900 flex items-center gap-2">
          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
            Step {number}
          </span>
          {title}
        </h4>
        <NoteInput
          onAddNote={onAddNote}
          stepId={`step${number}`}
          compact
        />
      </div>
      {children}
    </div>
  );
}

interface CheckboxItemProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  measurement?: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
}

function CheckboxItem({ id, label, checked, onChange, measurement }: CheckboxItemProps) {
  return (
    <div className="flex items-center gap-3 py-2">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
      />
      <label
        htmlFor={id}
        className={`flex-1 text-sm ${checked ? 'line-through text-gray-400' : 'text-gray-700'}`}
      >
        {label}
      </label>
      {measurement && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{measurement.label}</span>
          <input
            type="text"
            value={measurement.value}
            onChange={e => measurement.onChange(e.target.value)}
            placeholder={measurement.placeholder}
            className="w-20 px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}
    </div>
  );
}
