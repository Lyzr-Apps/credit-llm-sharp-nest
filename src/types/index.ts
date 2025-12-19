// Common TypeScript types for your application

export interface User {
  id: string
  name: string
  email: string
}

export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

export type Theme = 'light' | 'dark'

export interface AppConfig {
  apiUrl: string
  theme: Theme
}

// Credit Calculator Types
export interface CalculationInput {
  problemStatement: string
  dailySessions: number
  queriesPerSession: number
  kbSize: 'Small' | 'Medium' | 'Large'
  modelPreference: 'GPT-5' | 'GPT-5-Mini' | 'GPT-5-Nano'
}

export interface ArchitectureDesign {
  agents: Array<{
    name: string
    type: string
    description: string
    tools: string[]
  }>
  knowledge_bases: Array<{
    name: string
    description: string
    estimated_size: string
  }>
  tools: string[]
  sessions_per_day: number
  queries_per_session: number
  model_recommendations: {
    primary_model: string
    reasoning: string
  }
}

export interface CostBreakdown {
  component: string
  quantity: number
  unit_cost: number
  total: number
  category: 'Creation Costs' | 'Runtime Costs' | 'Model Costs'
}

export interface CostCalculation {
  cost_breakdown: {
    creation_costs: {
      agents: number
      knowledge_bases: number
      tools: number
      total: number
    }
    runtime_costs: {
      kb_storage: number
      tool_usage: number
      total: number
    }
    model_costs: {
      estimated_monthly_tokens: number
      estimated_monthly_cost: number
    }
    total_monthly: number
    daily_average: number
  }
  itemized_breakdown: CostBreakdown[]
  optimization_tips: string[]
}

export interface CreditEstimateResult {
  architecture_summary: {
    agent_count: number
    kb_count: number
    tools_count: number
  }
  cost_breakdown: CostCalculation
  monthly_estimate: number
  daily_average: number
  optimization_tips: string[]
}

export interface SavedScenario {
  id: string
  name: string
  input: CalculationInput
  result: CreditEstimateResult
  timestamp: Date
}

export interface ComparisonData {
  scenarios: SavedScenario[]
}