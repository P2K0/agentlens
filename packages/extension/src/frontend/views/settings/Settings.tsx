import React, { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, STORAGE_KEY_SETTINGS } from '@/shared/constants'
import type { SettingsConfig } from '@/frontend/types'

const Settings: React.FC = () => {
    const [config, setConfig] = useState<SettingsConfig>(DEFAULT_SETTINGS)
    const [status, setStatus] = useState('')

    useEffect(() => {
        chrome.storage.sync.get([STORAGE_KEY_SETTINGS], (result) => {
            if (result[STORAGE_KEY_SETTINGS]) {
                setConfig(result[STORAGE_KEY_SETTINGS])
            }
        })
    }, [])

    const handleSave = () => {
        chrome.storage.sync.set({ [STORAGE_KEY_SETTINGS]: config }, () => {
            setStatus('Settings saved!')
            setTimeout(() => setStatus(''), 2000)
        })
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-6">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">AgentLens Settings</h1>

                <div className="space-y-6">

                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <h2 className="text-lg font-semibold mb-4 text-gray-700">Server Configuration</h2>
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-gray-600">MCP Server Port</label>
                            <input
                                type="number"
                                value={config.serverPort}
                                onChange={(e) => setConfig({ ...config, serverPort: Number(e.target.value) })}
                                className="input-base w-full max-w-xs"
                                placeholder="3699"
                            />
                            <p className="text-xs text-gray-500">Default port is 3699</p>
                        </div>
                    </div>


                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <h2 className="text-lg font-semibold mb-4 text-gray-700">Language</h2>
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-gray-600">Interface Language</label>
                            <select
                                value={config.language}
                                onChange={(e) => setConfig({ ...config, language: e.target.value as 'en' | 'zh' })}
                                className="input-base w-full max-w-xs"
                            >
                                <option value="en">English</option>
                                <option value="zh">中文 (Chinese)</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <span className="text-green-600 font-medium">{status}</span>
                        <button onClick={handleSave} className="btn-primary">
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings
