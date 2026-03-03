export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'

export async function GET(req: NextRequest) {
  try {
    const db = await getDb()
    const settings = await db.collection('settings').findOne({ _id: 'main' as any })
    
    const config = {
      assistant_name: settings?.assistant_name || 'AI Assistant',
      welcome_message: settings?.welcome_message || 'Hello! How can I help you today?',
      widget_color: settings?.widget_color || '#6366f1',
      widget_position: settings?.widget_position || 'bottom-right',
      auto_open: settings?.auto_open || false,
      delay_seconds: settings?.delay_seconds || 5,
      enable_chat_widget: settings?.enable_chat_widget !== false,
      avatar: settings?.avatar_base64 || settings?.avatar_url || '',
    }
    
    // Return settings as JSON for widget to fetch
    return NextResponse.json(config, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache',
      }
    })
  } catch (e) {
    return NextResponse.json({ error: 'Config error' }, { status: 500 })
  }
}
