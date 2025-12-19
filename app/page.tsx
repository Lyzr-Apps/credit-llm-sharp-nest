/**
 * MAIN PAGE - Lyzr Credit Calculator
 *
 * FILE STRUCTURE (DO NOT CHANGE):
 * - app/page.tsx       ← YOU ARE HERE - main page
 * - app/layout.tsx     ← root layout (pre-configured)
 * - app/error.tsx      ← error boundary (pre-configured)
 * - app/not-found.tsx  ← 404 page (pre-configured)
 * - app/loading.tsx    ← loading state (pre-configured)
 * - app/api/           ← API routes
 * - src/components/ui/ ← shadcn/ui components
 * - src/lib/utils.ts   ← cn() helper
 *
 * ⚠️ NEVER create src/app/ - files go in app/ directly!
 * ⚠️ NEVER create error.tsx, not-found.tsx - use the ones here!
 * ⚠️ NEVER import from 'next/document' - App Router doesn't use it!
 */

'use client'

import { useState, useCallback } from 'react'
import {
  FiSettings,
  FiDownload,
  FiRotateCcw,
  FiHelpCircle,
  FiZap,
  FiDatabase,
  FiTool,
  FiChevronDown,
  FiSave,
  FiEye,
} from 'react-icons/fi'
import type {
  CalculationInput,
  CreditEstimateResult,
  SavedScenario,
} from '@/types'
import { exportAsJSON, exportAsPDF, generateScenarioName } from '@/utils/exportUtils'

export default function HomePage() {
  const [input, setInput] = useState<CalculationInput>({
    problemStatement: '',
    dailySessions: 100,
    queriesPerSession: 5,
    kbSize: 'Medium',
    modelPreference: 'GPT-5',
  })

  const [result, setResult] = useState<CreditEstimateResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedTips, setExpandedTips] = useState(false)
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([])
  const [showComparison, setShowComparison] = useState(false)

  const handleCalculate = useCallback(async () => {
    if (!input.problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        throw new Error('Failed to calculate credits')
      }

      const data = await response.json()
      setResult(data.data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An error occurred during calculation'
      )
    } finally {
      setLoading(false)
    }
  }, [input])

  const handleSaveScenario = useCallback(() => {
    if (!result) return

    const scenario: SavedScenario = {
      id: `scenario-${Date.now()}`,
      name: generateScenarioName(input, new Date()),
      input,
      result,
      timestamp: new Date(),
    }

    setSavedScenarios((prev) => {
      const updated = [...prev, scenario]
      return updated.slice(-3)
    })
  }, [input, result])

  const handleExportJSON = useCallback(() => {
    if (!result) return
    exportAsJSON(input, result)
  }, [input, result])

  const handleExportPDF = useCallback(async () => {
    if (!result) return
    try {
      await exportAsPDF(input, result)
    } catch (err) {
      setError('Failed to export PDF. Please try JSON export instead.')
    }
  }, [input, result])

  const handleReset = useCallback(() => {
    setInput({
      problemStatement: '',
      dailySessions: 100,
      queriesPerSession: 5,
      kbSize: 'Medium',
      modelPreference: 'GPT-5',
    })
    setResult(null)
    setError(null)
  }, [])

  const handleInputChange = (field: keyof CalculationInput, value: any) => {
    setInput((prev) => ({ ...prev, [field]: value }))
  }

  const incrementValue = (field: 'dailySessions' | 'queriesPerSession', step = 1) => {
    setInput((prev) => ({
      ...prev,
      [field]: Math.max(1, prev[field] + step),
    }))
  }

  const decrementValue = (field: 'dailySessions' | 'queriesPerSession', step = 1) => {
    setInput((prev) => ({
      ...prev,
      [field]: Math.max(1, prev[field] - step),
    }))
  }

  const characterCount = input.problemStatement.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              Ly
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Credit Calculator</h1>
              <p className="text-xs text-slate-500">Estimate your agentic costs</p>
            </div>
          </div>
          <button
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Help"
          >
            <FiHelpCircle className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Panel (40%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Problem Statement Card */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Problem Statement
              </label>
              <textarea
                value={input.problemStatement}
                onChange={(e) =>
                  handleInputChange('problemStatement', e.target.value)
                }
                placeholder="Describe your app idea..."
                rows={6}
                maxLength={500}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="mt-2 text-xs text-slate-500 text-right">
                {characterCount}/500 characters
              </div>
            </div>

            {/* Usage Parameters Card */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
              <label className="block text-sm font-semibold text-slate-900 mb-4">
                Usage Parameters
              </label>

              {/* Daily Sessions */}
              <div className="mb-5">
                <label className="block text-sm text-slate-700 mb-2">
                  Expected Daily Sessions
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => decrementValue('dailySessions', 10)}
                    className="px-2 py-1 border border-slate-300 rounded text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={input.dailySessions}
                    onChange={(e) =>
                      handleInputChange('dailySessions', Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={() => incrementValue('dailySessions', 10)}
                    className="px-2 py-1 border border-slate-300 rounded text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Queries per Session */}
              <div className="mb-5">
                <label className="block text-sm text-slate-700 mb-2">
                  Queries per Session
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => decrementValue('queriesPerSession')}
                    className="px-2 py-1 border border-slate-300 rounded text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={input.queriesPerSession}
                    onChange={(e) =>
                      handleInputChange('queriesPerSession', Math.max(1, parseInt(e.target.value) || 1))
                    }
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={() => incrementValue('queriesPerSession')}
                    className="px-2 py-1 border border-slate-300 rounded text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* KB Size */}
              <div className="mb-5">
                <label className="block text-sm text-slate-700 mb-2">
                  Knowledge Base Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Small', 'Medium', 'Large'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => handleInputChange('kbSize', size)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        input.kbSize === size
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Preference */}
              <div className="mb-2">
                <label className="block text-sm text-slate-700 mb-2">
                  Model Preference
                </label>
                <select
                  value={input.modelPreference}
                  onChange={(e) =>
                    handleInputChange(
                      'modelPreference',
                      e.target.value as
                        | 'GPT-5'
                        | 'GPT-5-Mini'
                        | 'GPT-5-Nano'
                    )
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="GPT-5">GPT-5 (Fastest & Most Capable)</option>
                  <option value="GPT-5-Mini">GPT-5-Mini (Balanced)</option>
                  <option value="GPT-5-Nano">GPT-5-Nano (Cost-Effective)</option>
                </select>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleCalculate}
                disabled={loading || !input.problemStatement.trim()}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Calculating...
                  </>
                ) : (
                  <>
                    <FiZap className="w-4 h-4" />
                    Calculate Credits
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                className="w-full px-6 py-2 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
              >
                <FiRotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          {/* Results Panel (60%) */}
          <div className="lg:col-span-3 space-y-6">
            {!result ? (
              <div className="bg-white rounded-lg border border-slate-200 p-12 text-center shadow-sm">
                <FiSettings className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 text-lg">
                  Enter your app details and click Calculate to see your credit estimate
                </p>
              </div>
            ) : (
              <>
                {/* Architecture Summary Card */}
                <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    Architecture Summary
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <FiSettings className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-blue-600">
                        {result.architecture_summary.agent_count}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">Agents</p>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-4 text-center">
                      <FiDatabase className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-emerald-600">
                        {result.architecture_summary.kb_count}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">Knowledge Bases</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <FiTool className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-purple-600">
                        {result.architecture_summary.tools_count}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">Tools</p>
                    </div>
                  </div>
                </div>

                {/* Monthly Estimate Card */}
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg p-6 text-white shadow-sm">
                  <p className="text-sm font-medium text-emerald-100 mb-2">
                    Total Monthly Estimate
                  </p>
                  <p className="text-4xl font-bold mb-3">
                    {result.cost_breakdown.cost_breakdown.total_monthly.toLocaleString()} credits
                  </p>
                  <p className="text-sm text-emerald-100">
                    Daily average: {result.cost_breakdown.cost_breakdown.daily_average.toLocaleString()} credits
                  </p>
                </div>

                {/* Cost Breakdown Table */}
                <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    Cost Breakdown
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50">
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">
                            Component
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-slate-900">
                            Quantity
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-slate-900">
                            Unit Cost
                          </th>
                          <th className="text-right py-3 px-4 font-semibold text-slate-900">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.cost_breakdown.itemized_breakdown.map((item, idx) => (
                          <tr
                            key={idx}
                            className={`border-b border-slate-100 ${
                              idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                            }`}
                          >
                            <td className="py-3 px-4 text-slate-900">
                              {item.component}
                            </td>
                            <td className="text-right py-3 px-4 text-slate-700">
                              {item.quantity}
                            </td>
                            <td className="text-right py-3 px-4 text-slate-700">
                              {item.unit_cost.toLocaleString()}
                            </td>
                            <td className="text-right py-3 px-4 font-semibold text-slate-900">
                              {item.total.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Category Subtotals */}
                  <div className="mt-6 space-y-2 border-t border-slate-200 pt-4">
                    <div className="flex justify-between text-slate-700">
                      <span>Creation Costs:</span>
                      <span className="font-semibold">
                        {result.cost_breakdown.cost_breakdown.creation_costs.total.toLocaleString()} credits
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>Runtime Costs (Monthly):</span>
                      <span className="font-semibold">
                        {result.cost_breakdown.cost_breakdown.runtime_costs.total.toLocaleString()} credits
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>Model Costs (Monthly):</span>
                      <span className="font-semibold">
                        {result.cost_breakdown.cost_breakdown.model_costs.estimated_monthly_cost.toLocaleString()} credits
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-emerald-600 bg-emerald-50 -mx-6 -mb-6 px-6 py-4 rounded-b-lg">
                      <span>Total Monthly:</span>
                      <span>
                        {result.cost_breakdown.cost_breakdown.total_monthly.toLocaleString()} credits
                      </span>
                    </div>
                  </div>
                </div>

                {/* Optimization Tips */}
                {result.cost_breakdown.optimization_tips &&
                  result.cost_breakdown.optimization_tips.length > 0 && (
                    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                      <button
                        onClick={() => setExpandedTips(!expandedTips)}
                        className="w-full flex items-center justify-between mb-4"
                      >
                        <h3 className="text-lg font-semibold text-slate-900">
                          Optimization Tips
                        </h3>
                        <FiChevronDown
                          className={`w-5 h-5 text-slate-600 transition-transform ${
                            expandedTips ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {expandedTips && (
                        <ul className="space-y-3">
                          {result.cost_breakdown.optimization_tips.map(
                            (tip, idx) => (
                              <li key={idx} className="flex gap-3 text-slate-700">
                                <span className="text-emerald-600 font-bold mt-0.5">
                                  •
                                </span>
                                <span>{tip}</span>
                              </li>
                            )
                          )}
                        </ul>
                      )}
                    </div>
                  )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleExportJSON}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <FiDownload className="w-4 h-4" />
                    Export JSON
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <FiDownload className="w-4 h-4" />
                    Export PDF
                  </button>
                  <button
                    onClick={handleSaveScenario}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <FiSave className="w-4 h-4" />
                    Save Scenario
                  </button>
                  {savedScenarios.length > 0 && (
                    <button
                      onClick={() => setShowComparison(!showComparison)}
                      className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <FiEye className="w-4 h-4" />
                      Compare ({savedScenarios.length})
                    </button>
                  )}
                </div>

                {/* Comparison Panel */}
                {showComparison && savedScenarios.length > 0 && (
                  <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">
                      Saved Scenarios
                    </h3>
                    <div className="space-y-3">
                      {savedScenarios.map((scenario) => (
                        <div
                          key={scenario.id}
                          className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {scenario.name}
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                {new Date(scenario.timestamp).toLocaleString()}
                              </p>
                            </div>
                            <p className="text-lg font-bold text-emerald-600">
                              {scenario.result.cost_breakdown.cost_breakdown.total_monthly.toLocaleString()}
                            </p>
                          </div>
                          <p className="text-sm text-slate-600">
                            {scenario.input.problemStatement.substring(0, 100)}
                            {scenario.input.problemStatement.length > 100 ? '...' : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
