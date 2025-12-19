import type { CalculationInput, CreditEstimateResult } from '@/types'

export interface ExportData {
  timestamp: string
  input: CalculationInput
  result: CreditEstimateResult
}

export function exportAsJSON(
  input: CalculationInput,
  result: CreditEstimateResult,
  scenarioName?: string
) {
  const exportData: ExportData = {
    timestamp: new Date().toISOString(),
    input,
    result,
  }

  const filename = `lyzr-credit-estimate-${scenarioName || 'export'}-${Date.now()}.json`
  const element = document.createElement('a')
  element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(exportData, null, 2))}`)
  element.setAttribute('download', filename)
  element.style.display = 'none'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

export async function exportAsPDF(
  input: CalculationInput,
  result: CreditEstimateResult,
  scenarioName?: string
) {
  // Dynamically import jsPDF to avoid bundling issues
  const { jsPDF } = await import('jspdf') as any

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  let yPosition = 20

  const lineHeight = 7
  const margin = 20

  // Header
  doc.setFontSize(18)
  doc.text('Lyzr Credit Calculator - Estimate', margin, yPosition)
  yPosition += 12

  // Metadata
  doc.setFontSize(10)
  doc.setTextColor(100, 100, 100)
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, yPosition)
  yPosition += lineHeight

  if (scenarioName) {
    doc.text(`Scenario: ${scenarioName}`, margin, yPosition)
    yPosition += lineHeight
  }

  yPosition += 5

  // Problem Statement Section
  doc.setFontSize(12)
  doc.setTextColor(0, 0, 0)
  doc.text('Problem Statement', margin, yPosition)
  yPosition += lineHeight

  doc.setFontSize(10)
  const problemLines = doc.splitTextToSize(input.problemStatement, pageWidth - 2 * margin)
  doc.text(problemLines, margin, yPosition)
  yPosition += problemLines.length * lineHeight + 5

  // Usage Parameters Section
  doc.setFontSize(12)
  doc.text('Usage Parameters', margin, yPosition)
  yPosition += lineHeight

  doc.setFontSize(10)
  const params = [
    `Daily Sessions: ${input.dailySessions}`,
    `Queries per Session: ${input.queriesPerSession}`,
    `Knowledge Base Size: ${input.kbSize}`,
    `Model Preference: ${input.modelPreference}`,
  ]

  params.forEach((param) => {
    doc.text(param, margin + 5, yPosition)
    yPosition += lineHeight
  })

  yPosition += 5

  // Architecture Summary
  doc.setFontSize(12)
  doc.text('Architecture Summary', margin, yPosition)
  yPosition += lineHeight

  doc.setFontSize(10)
  doc.text(
    `Agents: ${result.architecture_summary.agent_count} | Knowledge Bases: ${result.architecture_summary.kb_count} | Tools: ${result.architecture_summary.tools_count}`,
    margin + 5,
    yPosition
  )
  yPosition += lineHeight + 5

  // Cost Breakdown
  doc.setFontSize(12)
  doc.text('Cost Breakdown', margin, yPosition)
  yPosition += lineHeight

  doc.setFontSize(10)

  // Creation Costs
  doc.setFont(undefined, 'bold')
  doc.text('Creation Costs:', margin + 5, yPosition)
  yPosition += lineHeight

  doc.setFont(undefined, 'normal')
  const creationItems = [
    `Agents: ${result.cost_breakdown.cost_breakdown.creation_costs.agents} credits`,
    `Knowledge Bases: ${result.cost_breakdown.cost_breakdown.creation_costs.knowledge_bases} credits`,
    `Tools: ${result.cost_breakdown.cost_breakdown.creation_costs.tools} credits`,
    `Subtotal: ${result.cost_breakdown.cost_breakdown.creation_costs.total} credits`,
  ]

  creationItems.forEach((item) => {
    doc.text(item, margin + 10, yPosition)
    yPosition += lineHeight
  })

  yPosition += 3

  // Runtime Costs
  doc.setFont(undefined, 'bold')
  doc.text('Runtime Costs (Monthly):', margin + 5, yPosition)
  yPosition += lineHeight

  doc.setFont(undefined, 'normal')
  const runtimeItems = [
    `KB Storage: ${result.cost_breakdown.cost_breakdown.runtime_costs.kb_storage} credits`,
    `Tool Usage: ${result.cost_breakdown.cost_breakdown.runtime_costs.tool_usage} credits`,
    `Subtotal: ${result.cost_breakdown.cost_breakdown.runtime_costs.total} credits`,
  ]

  runtimeItems.forEach((item) => {
    doc.text(item, margin + 10, yPosition)
    yPosition += lineHeight
  })

  yPosition += 3

  // Model Costs
  doc.setFont(undefined, 'bold')
  doc.text('Model Costs (Monthly):', margin + 5, yPosition)
  yPosition += lineHeight

  doc.setFont(undefined, 'normal')
  doc.text(
    `Tokens: ${result.cost_breakdown.cost_breakdown.model_costs.estimated_monthly_tokens.toLocaleString()}`,
    margin + 10,
    yPosition
  )
  yPosition += lineHeight
  doc.text(
    `Cost: ${result.cost_breakdown.cost_breakdown.model_costs.estimated_monthly_cost} credits`,
    margin + 10,
    yPosition
  )
  yPosition += lineHeight + 5

  // Monthly Estimate
  doc.setFontSize(12)
  doc.setFont(undefined, 'bold')
  doc.text(
    `Total Monthly: ${result.cost_breakdown.cost_breakdown.total_monthly.toLocaleString()} credits`,
    margin,
    yPosition
  )
  yPosition += lineHeight

  doc.setFont(undefined, 'normal')
  doc.text(`Daily Average: ${result.cost_breakdown.cost_breakdown.daily_average.toLocaleString()} credits`, margin, yPosition)
  yPosition += lineHeight + 5

  // Optimization Tips
  if (result.optimization_tips && result.optimization_tips.length > 0) {
    if (yPosition > pageHeight - 40) {
      doc.addPage()
      yPosition = 20
    }

    doc.setFontSize(12)
    doc.text('Optimization Tips', margin, yPosition)
    yPosition += lineHeight

    doc.setFontSize(10)
    result.optimization_tips.forEach((tip) => {
      const tipLines = doc.splitTextToSize(`• ${tip}`, pageWidth - 2 * margin - 5)
      doc.text(tipLines, margin + 5, yPosition)
      yPosition += tipLines.length * lineHeight
    })
  }

  // Save PDF
  const filename = `lyzr-credit-estimate-${scenarioName || 'export'}-${Date.now()}.pdf`
  doc.save(filename)
}

export function generateScenarioName(
  input: CalculationInput,
  timestamp: Date
): string {
  const date = timestamp.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const summary = input.problemStatement.split(' ').slice(0, 3).join('-').toLowerCase()
  return `${summary}-${date}`
}
