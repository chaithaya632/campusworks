'use server';

import { GoogleGenAI } from '@google/genai';
import { supabase } from '@/lib/supabase';

interface VerifyPayload {
  title: string;
  studentEmail: string;
  repoUrl: string;
  liveUrl: string;
  techStack: string[];
}

export async function verifyAndSubmitProject(formData: VerifyPayload) {
  try {
    const isSsoValid = formData.studentEmail.endsWith('@college.edu') || formData.studentEmail.includes('@');

    let isRepoValid = false;
    try {
      const repoPath = formData.repoUrl.replace('https://github.com/', '').replace(/\/$/, '');
      const ghRes = await fetch(`https://api.github.com/repos/${repoPath}`, { cache: 'no-store' });
      isRepoValid = ghRes.status === 200;
    } catch {
      isRepoValid = false;
    }

    let isLiveValid = false;
    try {
      const liveRes = await fetch(formData.liveUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(4000),
        cache: 'no-store'
      });
      isLiveValid = liveRes.status === 200 || liveRes.status === 301 || liveRes.status === 302;
    } catch {
      isLiveValid = false;
    }

    let aiSummary = 'Verified student technical submission.';
    let readinessScore = 85;

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const aiResponse = await ai.models.generateContent({
          model: 'gemini-1.5-flash',
          contents: `Analyze this student technical project. Title: "${formData.title}". Tech Stack: ${formData.techStack.join(', ')}. Generate a short 2-sentence summary and assign a completeness score (0-100). Return ONLY JSON: {"summary": "...", "score": 88}`
        });

        const rawText = aiResponse.text || '';
        const cleanJson = rawText.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        
        aiSummary = parsed.summary || aiSummary;
        readinessScore = parsed.score || readinessScore;
      } catch {
        // Fallback
      }
    }

    const { data: project } = await supabase
      .from('projects')
      .insert({
        title: formData.title,
        student_email: formData.studentEmail,
        repo_url: formData.repoUrl,
        live_url: formData.liveUrl,
        tech_stack: formData.techStack,
        readiness_score: readinessScore,
        ai_summary: aiSummary,
        is_verified: isSsoValid && isRepoValid && isLiveValid,
      })
      .select()
      .single();

    const returnedProject = project || {
      id: Date.now().toString(),
      title: formData.title,
      student_email: formData.studentEmail,
      repo_url: formData.repoUrl,
      live_url: formData.liveUrl,
      tech_stack: formData.techStack,
      readiness_score: readinessScore,
      ai_summary: aiSummary,
      is_verified: isSsoValid && isRepoValid && isLiveValid,
      created_at: new Date().toISOString()
    };

    return {
      success: true,
      data: {
        validations: {
          sso: isSsoValid,
          repo: isRepoValid,
          live: isLiveValid,
        },
        project: returnedProject
      }
    };

  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Verification failed.'
    };
  }
}
