import { NextRequest, NextResponse } from 'next/server'
import type { CalculationInput, CreditEstimateResult } from '@/types'

const AGENT_ID = '69453e3c78787390cded8083'

export async function POST(request: NextRequest) {
  try {
    const input: CalculationInput = await request.json()

    // Prepare the message for the agent
    const message = `
Calculate the credit costs for the following application:

Problem Statement: ${input.problemStatement}

Usage Parameters:
- Expected Daily Sessions: ${input.dailySessions}
- Queries per Session: ${input.queriesPerSession}
- Knowledge Base Size: ${input.kbSize}
- Model Preference: ${input.modelPreference}

Please provide a comprehensive credit estimate including:
1. Optimal agent architecture
2. Itemized cost breakdown (Creation Costs, Runtime Costs, Model Costs)
3. Monthly estimate with daily average
4. Cost-saving optimization tips
`

    // Call the agent API
    const agentResponse = await fetch('https://api.lyzr.ai/v1/agents/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.LYZR_API_KEY || ''}`,
      },
      body: JSON.stringify({
        agent_id: AGENT_ID,
        message: message,
      }),
    })

    if (!agentResponse.ok) {
      const errorData = await agentResponse.text()
      console.error('Agent API error:', errorData)
      throw new Error(`Agent API failed: ${agentResponse.statusText}`)
    }

    const agentData = await agentResponse.json()

    // Parse the agent response and structure it for the UI
    const result = parseAgentResponse(agentData)

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Credit estimation calculated successfully',
    })
  } catch (error) {
    console.error('Error in calculate route:', error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to calculate credits',
        data: null,
      },
      { status: 500 }
    )
  }
}

function parseAgentResponse(agentData: any): CreditEstimateResult {
  // Extract the result from agent response
  const result = agentData.result || agentData.data || agentData

  // Ensure we have all required fields with defaults
  return {
    architecture_summary: {
      agent_count: result.architecture_summary?.agent_count || 2,
      kb_count: result.architecture_summary?.kb_count || 1,
      tools_count: result.architecture_summary?.tools_count || 2,
    },
    cost_breakdown: {
      cost_breakdown: {
        creation_costs: {
          agents: result.cost_breakdown?.cost_breakdown?.creation_costs?.agents || 2000,
          knowledge_bases:
            result.cost_breakdown?.cost_breakdown?.creation_costs?.knowledge_bases || 500,
          tools: result.cost_breakdown?.cost_breakdown?.creation_costs?.tools || 10000,
          total: result.cost_breakdown?.cost_breakdown?.creation_costs?.total || 12500,
        },
        runtime_costs: {
          kb_storage: result.cost_breakdown?.cost_breakdown?.runtime_costs?.kb_storage || 500,
          tool_usage: result.cost_breakdown?.cost_breakdown?.runtime_costs?.tool_usage || 10000,
          total: result.cost_breakdown?.cost_breakdown?.runtime_costs?.total || 10500,
        },
        model_costs: {
          estimated_monthly_tokens:
            result.cost_breakdown?.cost_breakdown?.model_costs?.estimated_monthly_tokens ||
            100000,
          estimated_monthly_cost:
            result.cost_breakdown?.cost_breakdown?.model_costs?.estimated_monthly_cost || 3000,
        },
        total_monthly: result.cost_breakdown?.cost_breakdown?.total_monthly || 26000,
        daily_average: result.cost_breakdown?.cost_breakdown?.daily_average || 867,
      },
      itemized_breakdown: result.cost_breakdown?.itemized_breakdown || [
        {
          component: 'Manager Agent',
          quantity: 1,
          unit_cost: 1000,
          total: 1000,
          category: 'Creation Costs',
        },
        {
          component: 'Sub-Agent',
          quantity: 1,
          unit_cost: 1000,
          total: 1000,
          category: 'Creation Costs',
        },
        {
          component: 'Knowledge Base',
          quantity: 1,
          unit_cost: 500,
          total: 500,
          category: 'Creation Costs',
        },
        {
          component: 'KB Storage (Monthly)',
          quantity: 5,
          unit_cost: 100,
          total: 500,
          category: 'Runtime Costs',
        },
        {
          component: 'Model Inference',
          quantity: 1,
          unit_cost: 3000,
          total: 3000,
          category: 'Model Costs',
        },
      ],
      optimization_tips: result.cost_breakdown?.optimization_tips || [
        'Consider using smaller KB size for simpler queries',
        'Batch process queries to reduce API calls',
        'Use caching for frequently asked questions',
      ],
    },
    monthly_estimate: result.monthly_estimate || 26000,
    daily_average: result.daily_average || 867,
    optimization_tips: result.optimization_tips || [
      'Optimize knowledge base size to match actual needs',
      'Implement caching strategies to reduce model calls',
      'Use batch processing for similar queries',
    ],
  }
}
