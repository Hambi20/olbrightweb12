import React, { useState } from 'react';
import { safeFetchJson } from '../lib/api';

interface DeveloperSDKHubProps {
  onClose?: () => void;
}

export const DeveloperSDKHub: React.FC<DeveloperSDKHubProps> = ({ onClose }) => {
  const [selectedFramework, setSelectedFramework] = useState<'flutter' | 'react-native' | 'kmp' | 'xamarin'>('flutter');
  const [testPrompt, setTestPrompt] = useState('How can a student apply to Ol-Bright International College Dire Dawa campus?');
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://olbrightcollege.edu.et';

  const snippets = {
    flutter: `// Flutter (Dart) - Gemini 3.6 Flash Mobile AI Integration
import 'dart:convert';
import 'package:http/http.dart' as http;

class OlBrightMobileAIService {
  static const String endpoint = '$baseUrl/api/ai/mobile-query';

  Future<String> queryCollegeAI(String userPrompt) async {
    final response = await http.post(
      Uri.parse(endpoint),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'prompt': userPrompt,
        'framework': 'flutter',
      }),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return data['response'] ?? 'No response';
    } else {
      throw Exception('Failed to query Ol-Bright AI: \${response.body}');
    }
  }
}`,

    'react-native': `// React Native (TypeScript) - Gemini 3.6 Flash Integration
import React, { useState } from 'react';

const API_URL = '$baseUrl/api/ai/mobile-query';

export async function sendQueryToCollegeAI(prompt: string): Promise<string> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      framework: 'react-native',
    }),
  });

  if (!res.ok) {
    throw new Error('Ol-Bright AI API call failed with status ' + res.status);
  }

  const data = await res.json();
  return data.response;
}`,

    kmp: `// Kotlin Multiplatform (KMP) - Gemini 3.6 Flash Ktor Client
import io.ktor.client.*
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

@Serializable
data class MobileQueryRequest(val prompt: String, val framework: String = "kmp")

@Serializable
data class MobileQueryResponse(val ok: Boolean, val response: String)

class OlBrightKmpAIService(private val client: HttpClient) {
    private val endpoint = "$baseUrl/api/ai/mobile-query"

    suspend fun queryCollegeAI(userPrompt: String): String {
        const responseText = client.post(endpoint) {
            contentType(ContentType.Application.Json)
            setBody(MobileQueryRequest(prompt = userPrompt))
        }.bodyAsText()

        val json = Json { ignoreUnknownKeys = true }
        val parsed = json.decodeFromString<MobileQueryResponse>(responseText)
        return parsed.response
    }
}`,

    xamarin: `// Xamarin / .NET MAUI (C#) - Gemini 3.6 Flash Integration
using System;
using System.Text;
using System.Text.Json;
using System.Net.Http;
using System.Threading.Tasks;

public class OlBrightXamarinAIService
{
    private readonly HttpClient _httpClient = new HttpClient();
    private const string ApiUrl = "$baseUrl/api/ai/mobile-query";

    public async Task<string> QueryCollegeAIAsync(string prompt)
    {
        var payload = new
        {
            prompt = prompt,
            framework = "xamarin"
        };

        var json = JsonSerializer.Serialize(payload);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync(ApiUrl, content);
        response.EnsureSuccessStatusCode();

        var responseBody = await response.ContentReadAsStringAsync();
        using var doc = JsonDocument.Parse(responseBody);
        return doc.RootElement.GetProperty("response").GetString();
    }
}`
  };

  const handleRunTest = async () => {
    if (!testPrompt.trim()) return;
    setLoading(true);
    setTestOutput(null);
    try {
      const data = await safeFetchJson('/api/ai/mobile-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: testPrompt, framework: selectedFramework })
      });
      setTestOutput(data.response || JSON.stringify(data, null, 2));
    } catch (err: any) {
      setTestOutput(`Error: ${err.message || 'Failed to communicate with AI endpoint'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(snippets[selectedFramework]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl text-slate-100 max-w-4xl mx-auto my-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Cross-Platform Mobile & AI Integration Hub
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Build native mobile apps for Ol-Bright International College using Flutter, React Native, Kotlin Multiplatform, and Xamarin with Gemini 3.6 Flash.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xs font-semibold px-3 py-1.5 bg-slate-800 rounded-lg transition"
          >
            Close
          </button>
        )}
      </div>

      {/* FRAMEWORK SELECTOR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          onClick={() => setSelectedFramework('flutter')}
          className={`p-3 rounded-xl border text-left transition ${
            selectedFramework === 'flutter'
              ? 'bg-sky-950/60 border-sky-500 text-sky-200 font-bold'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-sm font-bold">1. Flutter</div>
          <div className="text-[11px] text-slate-400">Dart / Open Source</div>
        </button>

        <button
          onClick={() => setSelectedFramework('react-native')}
          className={`p-3 rounded-xl border text-left transition ${
            selectedFramework === 'react-native'
              ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200 font-bold'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-sm font-bold">2. React Native</div>
          <div className="text-[11px] text-slate-400">TypeScript / React</div>
        </button>

        <button
          onClick={() => setSelectedFramework('kmp')}
          className={`p-3 rounded-xl border text-left transition ${
            selectedFramework === 'kmp'
              ? 'bg-purple-950/60 border-purple-500 text-purple-200 font-bold'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-sm font-bold">3. Kotlin Multiplatform</div>
          <div className="text-[11px] text-slate-400">Kotlin / Ktor / Android</div>
        </button>

        <button
          onClick={() => setSelectedFramework('xamarin')}
          className={`p-3 rounded-xl border text-left transition ${
            selectedFramework === 'xamarin'
              ? 'bg-indigo-950/60 border-indigo-500 text-indigo-200 font-bold'
              : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:border-slate-500'
          }`}
        >
          <div className="text-sm font-bold">4. Xamarin / MAUI</div>
          <div className="text-[11px] text-slate-400">C# / .NET Cross-Platform</div>
        </button>
      </div>

      {/* CODE SNIPPET DISPLAY */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
          <span>
            {selectedFramework === 'flutter' && 'Flutter (Dart) Integration Code'}
            {selectedFramework === 'react-native' && 'React Native (TypeScript) Integration Code'}
            {selectedFramework === 'kmp' && 'Kotlin Multiplatform (KMP) Integration Code'}
            {selectedFramework === 'xamarin' && 'Xamarin / .NET MAUI (C#) Integration Code'}
          </span>
          <button
            onClick={handleCopy}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded-lg border border-slate-700 transition"
          >
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
        <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto max-h-72 leading-relaxed">
          {snippets[selectedFramework]}
        </pre>
      </div>

      {/* LIVE AI TESTING CONSOLE */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-3">
        <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">
          Interactive Gemini 3.6 Flash Test Console ({selectedFramework.toUpperCase()})
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={testPrompt}
            onChange={(e) => setTestPrompt(e.target.value)}
            placeholder="Enter question for Ol-Bright AI model..."
            className="flex-1 bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
          />
          <button
            onClick={handleRunTest}
            disabled={loading}
            className="bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
          >
            {loading ? 'Executing...' : 'Test API'}
          </button>
        </div>

        {testOutput && (
          <div className="mt-3 p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-1">
            <div className="text-[10px] text-slate-400 uppercase font-mono">
              Model: Gemini 3.6 Flash | Client: {selectedFramework}
            </div>
            <div className="text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
              {testOutput}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
