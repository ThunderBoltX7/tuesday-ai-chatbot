import React, { useState, useEffect } from 'react';
import { type Settings } from '../types';
import { XIcon } from './Icons';
import { PERSONALITY_PRESETS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSettingsChange: (newSettings: Settings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSettingsChange }) => {
  const [currentSettings, setCurrentSettings] = useState(settings);

  useEffect(() => {
    setCurrentSettings(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSettingsChange(currentSettings);
    onClose();
  };

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const presetKey = e.target.value;
    const prompt = PERSONALITY_PRESETS[presetKey] || PERSONALITY_PRESETS.default;
    setCurrentSettings(prev => ({ ...prev, systemPrompt: prompt }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-t-bg-light dark:bg-t-bg-dark border border-t-border-light dark:border-t-border-dark rounded-lg shadow-2xl p-6 w-full max-w-lg relative animate-fade-in text-t-text-light dark:text-t-text-dark" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-full hover:bg-t-accent-light dark:hover:bg-t-accent-dark">
          <XIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold mb-6">Settings</h2>

        <div className="space-y-6">
          <div>
            <label htmlFor="personality" className="block text-sm font-medium mb-2">
              AI Personality (System Prompt)
            </label>
             <select
              id="personality"
              onChange={handlePresetChange}
              className="w-full p-2 border border-t-border-light dark:border-t-border-dark rounded-md bg-t-bg-light dark:bg-t-accent-dark focus:ring-1 focus:ring-gray-500 focus:border-transparent"
            >
              {Object.keys(PERSONALITY_PRESETS).map(key => (
                <option key={key} value={key} selected={currentSettings.systemPrompt === PERSONALITY_PRESETS[key]}>
                  {key.charAt(0).toUpperCase() + key.slice(1).replace('-', ' ')}
                </option>
              ))}
            </select>
            <textarea
              id="systemPrompt"
              rows={4}
              value={currentSettings.systemPrompt}
              onChange={(e) => setCurrentSettings({ ...currentSettings, systemPrompt: e.target.value })}
              className="mt-2 w-full p-2 border border-t-border-light dark:border-t-border-dark rounded-md bg-t-bg-light dark:bg-t-accent-dark focus:ring-1 focus:ring-gray-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="temperature" className="block text-sm font-medium mb-2">
              Creativity (Temperature): {currentSettings.temperature.toFixed(2)}
            </label>
            <input
              type="range"
              id="temperature"
              min="0"
              max="1"
              step="0.01"
              value={currentSettings.temperature}
              onChange={(e) => setCurrentSettings({ ...currentSettings, temperature: parseFloat(e.target.value) })}
              className="w-full h-2 bg-t-accent-light dark:bg-t-accent-dark rounded-lg appearance-none cursor-pointer accent-t-text-light dark:accent-t-text-dark"
            />
          </div>

           <div>
            <div className="flex items-center">
              <input
                id="speakReplies"
                type="checkbox"
                checked={currentSettings.speakReplies}
                onChange={(e) => setCurrentSettings({ ...currentSettings, speakReplies: e.target.checked })}
                className="h-4 w-4 rounded border-t-border-light dark:border-t-border-dark bg-t-accent-light dark:bg-t-accent-dark text-t-text-light dark:text-t-text-dark focus:ring-gray-500"
              />
              <label htmlFor="speakReplies" className="ml-2 block text-sm">
                Speak Replies (Text-to-Speech)
              </label>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-t-text-light dark:bg-t-text-dark text-t-bg-light dark:text-t-bg-dark rounded-lg hover:opacity-90 transition-opacity shadow-md"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};