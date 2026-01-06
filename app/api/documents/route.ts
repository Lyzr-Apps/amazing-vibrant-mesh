import { NextRequest, NextResponse } from 'next/server'

// In-memory document storage (would be a database in production)
let documents: any[] = []

/**
 * GET /api/documents
 * List all uploaded documents
 */
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      documents,
      total: documents.length,
    })
  } catch (error) {
    console.error('Get documents error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/documents
 * Add a document (called after successful upload)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, name, size, asset_id } = body

    const document = {
      id: id || `doc-${Date.now()}`,
      name,
      size,
      asset_id,
      uploadedAt: new Date().toISOString(),
      status: 'ready',
    }

    documents.push(document)

    return NextResponse.json({
      success: true,
      document,
    })
  } catch (error) {
    console.error('Add document error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/documents/[id]
 * Delete a document
 */
export async function DELETE(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const id = url.pathname.split('/').pop()

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Document ID is required',
        },
        { status: 400 }
      )
    }

    const initialLength = documents.length
    documents = documents.filter((doc) => doc.id !== id)

    if (documents.length === initialLength) {
      return NextResponse.json(
        {
          success: false,
          error: 'Document not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully',
    })
  } catch (error) {
    console.error('Delete document error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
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
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
