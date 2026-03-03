export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'

export async function GET() {
  try {
    const db = await getDb()
    const settings = await db.collection('settings').findOne({ _id: 'main' as any })
    
    const defaults = {
      assistant_name: 'AI Assistant',
      welcome_message: 'Hello! How can I help you today?',
      instructions: 'You are a helpful AI assistant.',
      api_key: '',
      widget_color: '#6366f1',
      widget_position: 'bottom-right',
      auto_open: false,
      delay_seconds: 5,
      enable_chat_widget: true,
      avatar_url: '',
      avatar_base64: '',
    }
    
    return NextResponse.json({ ...defaults, ...settings, _id: undefined })
  } catch (e) {
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const db = await getDb()
    
    // Remove _id if present
    const { _id, ...data } = body
    
    await db.collection('settings').updateOne(
      { _id: 'main' as any },
      { $set: data },
      { upsert: true }
    )
    
    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
