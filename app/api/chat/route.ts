import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/chat
 * Send a query to the Knowledge Search Agent
 *
 * Request body:
 * {
 *   message: string (the user's question)
 *   agent_id: string (the agent ID)
 *   user_id?: string (optional user tracking)
 *   session_id?: string (optional session tracking)
 *   assets?: string[] (optional file asset IDs)
 * }
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, agent_id, user_id, session_id, assets } = body

    if (!message || !agent_id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: message and agent_id',
        },
        { status: 400 }
      )
    }

    // Forward to the internal agent API route
    const response = await fetch(new URL('/api/agent', request.nextUrl.origin), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        agent_id,
        user_id,
        session_id,
        assets,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    return NextResponse.json({
      success: true,
      response: data.response,
      raw_response: data.raw_response,
      agent_id: data.agent_id,
      timestamp: data.timestamp,
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
