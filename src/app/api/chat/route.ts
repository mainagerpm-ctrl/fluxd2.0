export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/mongodb'
import OpenAI from 'openai'

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId, history } = await req.json()
    
    const db = await getDb()
    const settings = await db.collection('settings').findOne({ _id: 'main' as any })
    
    if (!settings?.api_key) {
      return NextResponse.json({ error: 'API key not configured' }, { status: 400 })
    }
    
    const openai = new OpenAI({ apiKey: settings.api_key })
    
    // Build messages array
    const messages: any[] = [
      { role: 'system', content: settings.instructions || 'You are a helpful AI assistant.' }
    ]
    
    // Add history
    if (history && Array.isArray(history)) {
      for (const msg of history.slice(-20)) { // last 20 messages for context
        messages.push({ role: msg.role, content: msg.content })
      }
    }
    
    messages.push({ role: 'user', content: message })
    
    // Save user message
    await db.collection('messages').insertOne({
      sessionId,
      role: 'user',
      content: message,
      createdAt: new Date(),
    })
    
    // Get AI response
    const completion = await openai.chat.completions.create({
      model: settings.model || 'gpt-4o-mini',
      messages,
      max_tokens: 1000,
    })
    
    const reply = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.'
    
    // Save AI response
    await db.collection('messages').insertOne({
      sessionId,
      role: 'assistant',
      content: reply,
      createdAt: new Date(),
    })
    
    return NextResponse.json({ reply })
  } catch (e: any) {
    console.error(e)
    return NextResponse.json({ error: e.message || 'Chat error' }, { status: 500 })
  }
}
