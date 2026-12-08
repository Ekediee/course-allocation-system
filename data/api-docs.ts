export const PRODUCTION_BASE_URL = 'https://course-allocation.babcock.edu.ng';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS';

export type CodeLanguageId =
  | 'curl'
  | 'fetch'
  | 'axios'
  | 'python'
  | 'php'
  | 'csharp'
  | 'java'
  | 'go';

export interface ApiParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example: string;
}

export interface ApiCodeExample {
  id: CodeLanguageId;
  label: string;
  language: string;
  getCode: (baseUrl: string) => string;
}

export interface ApiMethodSpec {
  method: 'GET' | 'POST';
  label: string;
  whenToUse: string;
  paramSectionTitle: string;
  params: ApiParameter[];
  note?: string;
  getHttpPreview: (baseUrl: string) => string;
  codeExamples: ApiCodeExample[];
}

export interface ApiErrorCase {
  status: number;
  statusText: string;
  methods: ('GET' | 'POST')[];
  exampleBody: string;
  cause: string;
}

export interface ApiVerificationStep {
  title: string;
  description: string;
  getCommand?: (baseUrl: string) => string;
}

export interface ApiPlaygroundField {
  name: string;
  label: string;
  placeholder: string;
  required: boolean;
  helperText: string;
}

export interface ApiEndpointDoc {
  id: string;
  category: string;
  title: string;
  shortTitle: string;
  path: string;
  supportedMethods: HttpMethod[];
  authentication: string;
  responseFormat: string;
  caching: string;
  corsSummary: string;
  overview: string;
  methodSpecs: ApiMethodSpec[];
  sampleResponseStatus: string;
  sampleResponse: Record<string, unknown>;
  errors: ApiErrorCase[];
  cors: {
    headers: { name: string; value: string }[];
    preflightNote: string;
  };
  verificationSteps: ApiVerificationStep[];
  playground: {
    enabled: boolean;
    defaultMethod: 'GET' | 'POST';
    defaultValues: Record<string, string>;
    fields: ApiPlaygroundField[];
  };
}

const getHostFromBaseUrl = (baseUrl: string) =>
  baseUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

const ALLOCATION_ENDPOINT_PATH = '/api/allocation/by-session-semester-name';

export const API_ENDPOINTS: ApiEndpointDoc[] = [
  {
    id: 'allocation-by-session-semester',
    category: 'Allocations',
    title: 'Course Allocation by Session & Semester',
    shortTitle: 'By Session & Semester',
    path: ALLOCATION_ENDPOINT_PATH,
    supportedMethods: ['GET', 'POST', 'OPTIONS'],
    authentication: 'None (public / open endpoint)',
    responseFormat: 'application/json',
    caching: 'Live data (cache: no-store upstream)',
    corsSummary: 'Enabled (Access-Control-Allow-Origin: *)',
    overview:
      'Allows external applications and third-party developers to retrieve published course allocation records for a given academic session, optionally filtered by semester name. Both GET and POST return the exact same JSON payload.',
    methodSpecs: [
      {
        method: 'GET',
        label: 'GET (Query Parameters)',
        whenToUse:
          'Use GET when you want simple URL-based requests, browser address-bar testing, or standard REST read integrations.',
        paramSectionTitle: 'Query Parameters',
        params: [
          {
            name: 'session',
            type: 'string',
            required: true,
            description: 'Academic session name. Leading/trailing whitespace is trimmed.',
            example: '2025/2026',
          },
          {
            name: 'semester',
            type: 'string',
            required: false,
            description:
              'Semester name filter. Omit (or leave blank) to retrieve all semesters in the session.',
            example: 'First Semester',
          },
        ],
        note: 'Always URL-encode query parameter values (for example, 2025/2026 -> 2025%2F2026 and First Semester -> First%20Semester). Using your HTTP client query builder handles this automatically.',
        getHttpPreview: (baseUrl) =>
          `GET ${ALLOCATION_ENDPOINT_PATH}?session=2025%2F2026&semester=First%20Semester HTTP/1.1\nHost: ${getHostFromBaseUrl(baseUrl)}\nAccept: application/json`,
        codeExamples: [
          {
            id: 'curl',
            label: 'cURL',
            language: 'bash',
            getCode: (baseUrl) => `# Fetch all semesters for a session
curl -X GET \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}?session=2025%2F2026" \\
  -H "Accept: application/json"

# Fetch a specific semester in a session
curl -X GET \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}?session=2025%2F2026&semester=First%20Semester" \\
  -H "Accept: application/json"`,
          },
          {
            id: 'fetch',
            label: 'JS / TS (fetch)',
            language: 'typescript',
            getCode: (baseUrl) => `const baseUrl = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}";

async function getAllocationsViaGet(session: string, semester?: string) {
  const params = new URLSearchParams({ session });
  if (semester) {
    params.set("semester", semester);
  }

  const response = await fetch(\`\${baseUrl}?\${params.toString()}\`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || \`Request failed with status \${response.status}\`);
  }

  return data;
}

// Usage
getAllocationsViaGet("2025/2026", "First Semester")
  .then(console.log)
  .catch(console.error);`,
          },
          {
            id: 'axios',
            label: 'JS / TS (axios)',
            language: 'typescript',
            getCode: (baseUrl) => `import axios from "axios";

const { data } = await axios.get(
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}",
  {
    params: {
      session: "2025/2026",
      semester: "First Semester", // optional
    },
    headers: {
      Accept: "application/json",
    },
  }
);

console.log(data);`,
          },
          {
            id: 'python',
            label: 'Python',
            language: 'python',
            getCode: (baseUrl) => `import requests

url = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}"
params = {
    "session": "2025/2026",
    "semester": "First Semester",  # optional; remove to fetch all semesters
}

response = requests.get(
    url,
    params=params,
    headers={"Accept": "application/json"},
    timeout=30,
)
response.raise_for_status()
data = response.json()
print(data)`,
          },
          {
            id: 'php',
            label: 'PHP',
            language: 'php',
            getCode: (baseUrl) => `<?php

$query = http_build_query([
    'session' => '2025/2026',
    'semester' => 'First Semester', // optional
]);

$url = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}?{$query}";

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Accept: application/json'],
    CURLOPT_TIMEOUT => 30,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($response, true);
if ($httpCode >= 400) {
    throw new RuntimeException($data['error'] ?? "Request failed ({$httpCode})");
}

print_r($data);`,
          },
          {
            id: 'csharp',
            label: 'C# (.NET)',
            language: 'csharp',
            getCode: (baseUrl) => `using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;

using var client = new HttpClient();
client.DefaultRequestHeaders.Accept.Add(
    new MediaTypeWithQualityHeaderValue("application/json")
);

var session = Uri.EscapeDataString("2025/2026");
var semester = Uri.EscapeDataString("First Semester");
var url = $"${baseUrl}${ALLOCATION_ENDPOINT_PATH}?session={session}&semester={semester}";

var response = await client.GetAsync(url);
var body = await response.Content.ReadAsStringAsync();

if (!response.IsSuccessStatusCode)
{
    throw new Exception($"Request failed ({(int)response.StatusCode}): {body}");
}

Console.WriteLine(body);`,
          },
          {
            id: 'java',
            label: 'Java',
            language: 'java',
            getCode: (baseUrl) => `import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

public class AllocationGetExample {
    public static void main(String[] args) throws Exception {
        String session = URLEncoder.encode("2025/2026", StandardCharsets.UTF_8);
        String semester = URLEncoder.encode("First Semester", StandardCharsets.UTF_8);
        String url = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}"
                + "?session=" + session + "&semester=" + semester;

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Accept", "application/json")
                .GET()
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response.statusCode());
        System.out.println(response.body());
    }
}`,
          },
          {
            id: 'go',
            label: 'Go',
            language: 'go',
            getCode: (baseUrl) => `package main

import (
\t"fmt"
\t"io"
\t"net/http"
\t"net/url"
)

func main() {
\tbaseURL := "${baseUrl}${ALLOCATION_ENDPOINT_PATH}"
\tparams := url.Values{}
\tparams.Add("session", "2025/2026")
\tparams.Add("semester", "First Semester") // optional

\treq, err := http.NewRequest(http.MethodGet, baseURL+"?"+params.Encode(), nil)
\tif err != nil {
\t\tpanic(err)
\t}
\treq.Header.Set("Accept", "application/json")

\tresp, err := http.DefaultClient.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer resp.Body.Close()

\tbody, _ := io.ReadAll(resp.Body)
\tfmt.Printf("Status: %d\\n%s\\n", resp.StatusCode, string(body))
}`,
          },
        ],
      },
      {
        method: 'POST',
        label: 'POST (JSON Body)',
        whenToUse:
          'Use POST when you prefer passing session and semester as a structured JSON payload instead of URL-encoding values like 2025/2026 and First Semester in query strings.',
        paramSectionTitle: 'Request Body Schema (application/json)',
        params: [
          {
            name: 'session',
            type: 'string',
            required: true,
            description: 'Must be a non-empty string (leading/trailing whitespace is trimmed).',
            example: '"2025/2026"',
          },
          {
            name: 'semester',
            type: 'string | null',
            required: false,
            description:
              'Optional. Must be a string if provided; null, omitted, or blank string fetches all semesters.',
            example: '"First Semester"',
          },
        ],
        getHttpPreview: (baseUrl) =>
          `POST ${ALLOCATION_ENDPOINT_PATH} HTTP/1.1\nHost: ${getHostFromBaseUrl(baseUrl)}\nContent-Type: application/json\nAccept: application/json\n\n{\n  "session": "2025/2026",\n  "semester": "First Semester"\n}`,
        codeExamples: [
          {
            id: 'curl',
            label: 'cURL',
            language: 'bash',
            getCode: (baseUrl) => `# Fetch all semesters for a session
curl -X POST \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"session": "2025/2026"}'

# Fetch a specific semester in a session
curl -X POST \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"session": "2025/2026", "semester": "First Semester"}'`,
          },
          {
            id: 'fetch',
            label: 'JS / TS (fetch)',
            language: 'typescript',
            getCode: (baseUrl) => `const endpoint = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}";

async function getAllocationsViaPost(session: string, semester?: string) {
  const payload: { session: string; semester?: string } = { session };
  if (semester) {
    payload.semester = semester;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || \`Request failed with status \${response.status}\`);
  }

  return data;
}

// Usage
getAllocationsViaPost("2025/2026", "First Semester")
  .then(console.log)
  .catch(console.error);`,
          },
          {
            id: 'axios',
            label: 'JS / TS (axios)',
            language: 'typescript',
            getCode: (baseUrl) => `import axios from "axios";

const { data } = await axios.post(
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}",
  {
    session: "2025/2026",
    semester: "First Semester", // optional
  },
  {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  }
);

console.log(data);`,
          },
          {
            id: 'python',
            label: 'Python',
            language: 'python',
            getCode: (baseUrl) => `import requests

url = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}"
payload = {
    "session": "2025/2026",
    "semester": "First Semester",  # optional; omit or set to None for all semesters
}

response = requests.post(
    url,
    json=payload,
    headers={"Accept": "application/json"},
    timeout=30,
)
response.raise_for_status()
data = response.json()
print(data)`,
          },
          {
            id: 'php',
            label: 'PHP',
            language: 'php',
            getCode: (baseUrl) => `<?php

$url = "${baseUrl}${ALLOCATION_ENDPOINT_PATH}";
$payload = json_encode([
    'session' => '2025/2026',
    'semester' => 'First Semester', // optional
]);

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Accept: application/json',
    ],
    CURLOPT_TIMEOUT => 30,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$data = json_decode($response, true);
if ($httpCode >= 400) {
    throw new RuntimeException($data['error'] ?? "Request failed ({$httpCode})");
}

print_r($data);`,
          },
          {
            id: 'csharp',
            label: 'C# (.NET)',
            language: 'csharp',
            getCode: (baseUrl) => `using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

using var client = new HttpClient();
client.DefaultRequestHeaders.Accept.Add(
    new MediaTypeWithQualityHeaderValue("application/json")
);

var payload = new
{
    session = "2025/2026",
    semester = "First Semester" // optional
};

var json = JsonSerializer.Serialize(payload);
using var content = new StringContent(json, Encoding.UTF8, "application/json");

var response = await client.PostAsync(
    "${baseUrl}${ALLOCATION_ENDPOINT_PATH}",
    content
);
var body = await response.Content.ReadAsStringAsync();

if (!response.IsSuccessStatusCode)
{
    throw new Exception($"Request failed ({(int)response.StatusCode}): {body}");
}

Console.WriteLine(body);`,
          },
          {
            id: 'java',
            label: 'Java',
            language: 'java',
            getCode: (baseUrl) => `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class AllocationPostExample {
    public static void main(String[] args) throws Exception {
        String jsonBody = """
                {
                  "session": "2025/2026",
                  "semester": "First Semester"
                }
                """;

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("${baseUrl}${ALLOCATION_ENDPOINT_PATH}"))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response.statusCode());
        System.out.println(response.body());
    }
}`,
          },
          {
            id: 'go',
            label: 'Go',
            language: 'go',
            getCode: (baseUrl) => `package main

import (
\t"bytes"
\t"encoding/json"
\t"fmt"
\t"io"
\t"net/http"
)

func main() {
\tpayload := map[string]string{
\t\t"session":  "2025/2026",
\t\t"semester": "First Semester", // optional
\t}
\tjsonBytes, err := json.Marshal(payload)
\tif err != nil {
\t\tpanic(err)
\t}

\treq, err := http.NewRequest(
\t\thttp.MethodPost,
\t\t"${baseUrl}${ALLOCATION_ENDPOINT_PATH}",
\t\tbytes.NewBuffer(jsonBytes),
\t)
\tif err != nil {
\t\tpanic(err)
\t}
\treq.Header.Set("Content-Type", "application/json")
\treq.Header.Set("Accept", "application/json")

\tresp, err := http.DefaultClient.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer resp.Body.Close()

\tbody, _ := io.ReadAll(resp.Body)
\tfmt.Printf("Status: %d\\n%s\\n", resp.StatusCode, string(body))
}`,
          },
        ],
      },
    ],
    sampleResponseStatus: '200 OK',
    sampleResponse: {
      session: {
        id: 1,
        name: '2025/2026',
      },
      semesters: [
        {
          id: 1,
          name: 'First Semester',
          programs: [
            {
              id: 3,
              name: 'Computer Science',
              courses: [
                {
                  allocation_id: 42,
                  course_id: 105,
                  code: 'COSC 201',
                  title: 'Computer Programming I',
                  unit: 3,
                  group_name: 'Group A',
                  class_option: 'Main',
                  lecturer: {
                    id: 12,
                    staff_id: 'STF001',
                    name: 'Dr. Jane Doe',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    errors: [
      {
        status: 400,
        statusText: 'Bad Request',
        methods: ['GET'],
        exampleBody: '{"error": "Missing required query parameter: session"}',
        cause: '`session` query param was omitted or blank.',
      },
      {
        status: 400,
        statusText: 'Bad Request',
        methods: ['POST'],
        exampleBody: '{"error": "Invalid JSON payload"}',
        cause: 'Request body is not valid JSON.',
      },
      {
        status: 400,
        statusText: 'Bad Request',
        methods: ['POST'],
        exampleBody: '{"error": "Missing or invalid required field: session"}',
        cause: '`session` is missing, blank, or not a string.',
      },
      {
        status: 400,
        statusText: 'Bad Request',
        methods: ['POST'],
        exampleBody: '{"error": "Invalid field: semester must be a string"}',
        cause: '`semester` was provided as a non-string value (e.g., a number).',
      },
      {
        status: 404,
        statusText: 'Not Found',
        methods: ['GET', 'POST'],
        exampleBody: '{"error": "Session not found"}',
        cause: 'No matching session or semester found on the backend.',
      },
      {
        status: 500,
        statusText: 'Internal Server Error',
        methods: ['GET', 'POST'],
        exampleBody: '{"error": "Server error"}',
        cause: 'Upstream backend unreachable or unexpected server error.',
      },
    ],
    cors: {
      headers: [
        { name: 'Access-Control-Allow-Origin', value: '*' },
        { name: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
        { name: 'Access-Control-Allow-Headers', value: 'Content-Type, Accept' },
      ],
      preflightNote:
        'OPTIONS preflight requests return 204 No Content with the CORS headers above, allowing browser POST requests with Content-Type: application/json to succeed without proxy workarounds.',
    },
    verificationSteps: [
      {
        title: 'Smoke test GET in browser address bar',
        description: 'Open the URL below and confirm a 200 OK JSON response.',
        getCommand: (baseUrl) =>
          `${baseUrl}${ALLOCATION_ENDPOINT_PATH}?session=2025%2F2026&semester=First%20Semester`,
      },
      {
        title: 'Smoke test POST via cURL',
        description: 'Send a JSON body request and verify status 200 OK.',
        getCommand: (baseUrl) => `curl -i -X POST \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{"session": "2025/2026", "semester": "First Semester"}'`,
      },
      {
        title: 'Verify validation error handling',
        description:
          'Call GET or POST without session and verify a 400 Bad Request JSON error payload is returned.',
      },
      {
        title: 'Verify CORS preflight (browser consumers)',
        description:
          'Confirm 204 No Content with Access-Control-Allow-Methods: GET, POST, OPTIONS.',
        getCommand: (baseUrl) => `curl -i -X OPTIONS \\
  "${baseUrl}${ALLOCATION_ENDPOINT_PATH}"`,
      },
    ],
    playground: {
      enabled: true,
      defaultMethod: 'GET',
      defaultValues: {
        session: '2025/2026',
        semester: 'First Semester',
      },
      fields: [
        {
          name: 'session',
          label: 'Session',
          placeholder: 'e.g. 2025/2026',
          required: true,
          helperText: 'Academic session name (required).',
        },
        {
          name: 'semester',
          label: 'Semester',
          placeholder: 'e.g. First Semester (optional)',
          required: false,
          helperText: 'Leave blank to retrieve all semesters in the session.',
        },
      ],
    },
  },
];
