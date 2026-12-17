const connectDB = require('../config/db');
const { Question } = require('../models/Question');

const sampleQuestions = [
  // ======================== 1. FRONTEND DEVELOPER (10 questions) ========================
  {
    category: 'Frontend Developer',
    subtopic: 'JavaScript Fundamentals',
    difficulty: 'Beginner',
    questionText: 'What is the difference between let, const and var in JavaScript?',
    hints: [
      'Explain scope, hoisting and use cases.',
      'Mention whether each keyword allows reassignment or redeclaration and how Temporal Dead Zone behaves.'
    ],
    sampleAnswer:
      'var is function-scoped (or globally scoped outside functions), allows redeclaration and reassignment, and is hoisted and initialized with undefined. let and const are block-scoped, are hoisted into the Temporal Dead Zone until declaration, and cannot be redeclared in the same scope. let allows reassignment while const prevents reassignment of the binding (though properties of const objects remain mutable). Prefer const by default and let when reassignment is needed.',
    evaluationKeywords: [
      'block scope',
      'function scope',
      'hoisting',
      'temporal dead zone',
      'reassignment',
      'redeclaration',
      'const immutable binding'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'HTML5 & Semantics',
    difficulty: 'Beginner',
    questionText: 'Why are semantic HTML elements important for accessibility and SEO?',
    hints: [
      'Think about screen readers, landmarks, and search engine crawlers.',
      'Mention elements like header, nav, main, article, and footer.'
    ],
    sampleAnswer:
      'Semantic HTML elements such as header, nav, main, article, section, and footer convey the structural meaning of content rather than just presentation. Assistive technologies like screen readers rely on these landmarks and heading hierarchies so users can navigate quickly, keyboard interactions work natively with elements like button and dialog, and search engines better understand page structure and primary content for indexing.',
    evaluationKeywords: [
      'screen reader',
      'accessibility',
      'landmarks',
      'seo',
      'meaningful structure',
      'nav main header footer',
      'keyboard navigation'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'CSS Layout',
    difficulty: 'Beginner',
    questionText: 'When would you choose CSS Grid over CSS Flexbox for a layout?',
    hints: [
      'Compare one-dimensional versus two-dimensional layout control.',
      'Give practical UI examples for each.'
    ],
    sampleAnswer:
      'Flexbox is designed for one-dimensional layouts—arranging items along a single row or column where content size often drives spacing, such as navigation bars, toolbars, or button groups. CSS Grid is designed for two-dimensional layouts—controlling both rows and columns simultaneously, such as full page shells, dashboard cards, and aligned grids with template areas or subgrid.',
    evaluationKeywords: [
      'one-dimensional',
      'two-dimensional',
      'rows and columns',
      'content-first',
      'grid-template-areas',
      'navbar toolbar',
      'dashboard layout'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'DOM & Events',
    difficulty: 'Intermediate',
    questionText: 'Explain event delegation in JavaScript and why it improves performance.',
    hints: [
      'Connect it to event bubbling and parent listeners.',
      'Explain how event.target helps handle dynamic child elements.'
    ],
    sampleAnswer:
      'Event delegation attaches a single event listener to a common parent container instead of binding separate listeners to every child element. Because events like click bubble up from the target element through its ancestors, the parent handler inspects event.target or event.target.closest() to identify which child triggered it. This reduces memory usage and automatically handles dynamically added elements.',
    evaluationKeywords: [
      'event bubbling',
      'parent listener',
      'event.target',
      'closest',
      'memory efficiency',
      'dynamic elements',
      'single listener'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'JavaScript Internals',
    difficulty: 'Intermediate',
    questionText: 'What is a closure in JavaScript, and what are common real-world use cases?',
    hints: [
      'Describe lexical scope and how inner functions retain outer variables.',
      'Mention data encapsulation, factory functions, or debouncing.'
    ],
    sampleAnswer:
      'A closure is formed when an inner function remembers and accesses variables from its outer lexical scope even after the outer function has finished executing. Common real-world uses include data encapsulation and private state in modules, function factories, memoization, currying, and stateful utilities like debounce and throttle handlers.',
    evaluationKeywords: [
      'lexical scope',
      'inner function',
      'outer function',
      'private state',
      'encapsulation',
      'debounce',
      'memoization'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'Asynchronous JavaScript',
    difficulty: 'Intermediate',
    questionText: 'How does the JavaScript Event Loop prioritize microtasks versus macrotasks?',
    hints: [
      'Contrast the call stack, microtask queue (Promises), and macrotask queue (setTimeout).',
      'Explain the execution order after each synchronous task finishes.'
    ],
    sampleAnswer:
      'JavaScript runs synchronous code on a single call stack. When the call stack clears, the Event Loop drains the entire microtask queue—such as Promise.then callbacks and queueMicrotask—before taking the next macrotask (like setTimeout, setInterval, or DOM events) and rendering updates. Therefore, resolved Promises execute before pending setTimeout callbacks even with a 0ms delay.',
    evaluationKeywords: [
      'call stack',
      'microtask queue',
      'macrotask',
      'promise',
      'settimeout',
      'drain microtasks',
      'single-threaded'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'React & State Management',
    difficulty: 'Intermediate',
    questionText: 'Explain the Virtual DOM, reconciliation, and why keys are important in lists.',
    hints: [
      'Explain how UI diffs work before updating the real DOM.',
      'Discuss why array index keys can cause bugs when items reorder.'
    ],
    sampleAnswer:
      'The Virtual DOM is a lightweight in-memory tree representation of the UI. When state changes, the framework creates a new tree and runs reconciliation (diffing) against the previous one to apply only minimal updates to the real browser DOM. Stable unique keys let the reconciler match existing list items across renders; using unstable array indexes during reordering or deletions can cause misplaced state and unnecessary re-renders.',
    evaluationKeywords: [
      'virtual dom',
      'reconciliation',
      'diffing',
      'minimal dom updates',
      'unique key',
      'reordering',
      'component state'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'Browser Storage & Auth',
    difficulty: 'Beginner',
    questionText: 'Compare localStorage, sessionStorage, and HTTP cookies for storing client data.',
    hints: [
      'Discuss persistence lifetime, capacity, and server transmission.',
      'Mention HttpOnly security implications for tokens.'
    ],
    sampleAnswer:
      'localStorage persists across browser restarts per origin and holds roughly 5–10 MB with manual JS access. sessionStorage lasts only for the current tab session. Cookies are smaller (~4 KB), support expiration dates, and are automatically sent with matching HTTP requests; marking cookies HttpOnly and Secure protects sensitive session tokens from XSS JavaScript access.',
    evaluationKeywords: [
      'persistence',
      'tab session',
      'http requests',
      'httponly',
      'size limit',
      'xss',
      'sameorigin'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'Web Performance',
    difficulty: 'Advanced',
    questionText: 'How would you diagnose and optimize Core Web Vitals (LCP, CLS, and INP)?',
    hints: [
      'Define what each metric measures: loading, layout stability, and responsiveness.',
      'Provide concrete fixes like image sizing, preloading, and splitting long tasks.'
    ],
    sampleAnswer:
      'LCP measures loading of the largest visible element and improves with preloading hero assets, fetchpriority="high", optimized images, and server caching. CLS measures unexpected layout shifts and is minimized by explicit width/height attributes, reserving ad/skeleton space, and avoiding late content injection. INP measures interaction responsiveness and improves by breaking up long main-thread tasks, debouncing handlers, and reducing heavy JavaScript execution.',
    evaluationKeywords: [
      'largest contentful paint',
      'cumulative layout shift',
      'interaction to next paint',
      'preload',
      'explicit dimensions',
      'long tasks',
      'main thread'
    ]
  },
  {
    category: 'Frontend Developer',
    subtopic: 'Web Security',
    difficulty: 'Advanced',
    questionText: 'What is Cross-Site Scripting (XSS) and how do you defend frontend applications against it?',
    hints: [
      'Distinguish stored, reflected, and DOM-based XSS.',
      'Mention escaping, avoiding raw innerHTML, Content Security Policy, and sanitization.'
    ],
    sampleAnswer:
      'XSS occurs when untrusted input is executed as JavaScript in a victim’s browser via stored, reflected, or DOM-based injection. Defenses include using safe text sinks like textContent instead of innerHTML, sanitizing unavoidable HTML with libraries like DOMPurify or the Sanitizer API, enforcing strict Content Security Policy (CSP) headers with nonces, and storing auth tokens in HttpOnly cookies.',
    evaluationKeywords: [
      'untrusted input',
      'textcontent',
      'innerhtml',
      'sanitization',
      'content security policy',
      'httponly',
      'dom xss'
    ]
  },

  // ======================== 2. BACKEND DEVELOPER (10 questions) ========================
  {
    category: 'Backend Developer',
    subtopic: 'REST API Design',
    difficulty: 'Beginner',
    questionText: 'What are the core principles of RESTful APIs and when do you use PUT versus PATCH?',
    hints: [
      'Mention statelessness, resource-oriented URLs, and HTTP methods.',
      'Explain full replacement versus partial update.'
    ],
    sampleAnswer:
      'REST APIs expose resources through consistent noun-based URIs, operate statelessly per request, use standard HTTP methods (GET, POST, PUT, PATCH, DELETE), and return meaningful HTTP status codes. PUT is idempotent and typically replaces the entire target resource representation, whereas PATCH applies partial updates to specific fields of a resource.',
    evaluationKeywords: [
      'stateless',
      'resources',
      'http methods',
      'status codes',
      'put full replacement',
      'patch partial update',
      'idempotent'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Express.js Middleware',
    difficulty: 'Beginner',
    questionText: 'How does middleware work in Express.js and why does order matter?',
    hints: [
      'Describe req, res, next and the request-response pipeline.',
      'Give examples like authentication, JSON parsing, and centralized error handlers.'
    ],
    sampleAnswer:
      'Express middleware functions receive req, res, and next and run sequentially in the order they are registered. Each middleware can inspect or modify the request/response, end the cycle, or call next() to pass control forward. Order is critical because body parsers and auth checks must execute before route handlers, while four-argument error-handling middleware must be mounted last.',
    evaluationKeywords: [
      'req res next',
      'sequential execution',
      'request pipeline',
      'next()',
      'error handling middleware',
      'authentication',
      'registration order'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Authentication & Security',
    difficulty: 'Intermediate',
    questionText: 'Explain how JWT authentication works and why passwords must be hashed with bcrypt.',
    hints: [
      'Cover header, payload, signature, and stateless verification.',
      'Explain salting and slow work factor in bcrypt.'
    ],
    sampleAnswer:
      'JSON Web Tokens consist of a Base64Url-encoded header, payload claims, and a cryptographic signature verified by the server to authenticate requests without storing session state in memory. Passwords must never be stored in plain text; bcrypt applies a unique per-user salt and an adaptive cost factor (work factor) that makes brute-force and rainbow-table attacks computationally expensive.',
    evaluationKeywords: [
      'header payload signature',
      'stateless verification',
      'salt',
      'work factor',
      'brute force',
      'no plain text',
      'authorization header'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Databases & MongoDB',
    difficulty: 'Intermediate',
    questionText: 'Compare SQL and NoSQL databases, and explain when MongoDB indexing helps or hurts.',
    hints: [
      'Contrast rigid schemas/joins with flexible documents.',
      'Mention read speedup versus write overhead and storage cost.'
    ],
    sampleAnswer:
      'SQL databases use structured tables, schemas, and ACID joins suited to strict relational data, while NoSQL databases like MongoDB store flexible JSON-like documents that scale horizontally and adapt quickly to evolving models. Indexes dramatically speed up read queries and sorting by avoiding full collection scans, but excessive indexes increase memory/storage usage and slow down write operations (inserts and updates).',
    evaluationKeywords: [
      'relational schema',
      'document model',
      'joins',
      'collection scan',
      'read performance',
      'write overhead',
      'indexes'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Node.js Internals',
    difficulty: 'Intermediate',
    questionText: 'Why is Node.js efficient for I/O-bound workloads, and how should you handle CPU-heavy tasks?',
    hints: [
      'Explain non-blocking asynchronous I/O and the libuv event loop.',
      'Mention worker threads or separate microservices for CPU-bound work.'
    ],
    sampleAnswer:
      'Node.js uses a single-threaded event loop backed by non-blocking asynchronous I/O (via libuv), allowing it to handle thousands of concurrent network or database requests without spawning a thread per connection. However, heavy synchronous CPU computations block the event loop for all users, so CPU-intensive work should be offloaded to Worker Threads, child processes, or external services.',
    evaluationKeywords: [
      'non-blocking i/o',
      'event loop',
      'libuv',
      'concurrency',
      'blocks event loop',
      'worker threads',
      'offload cpu'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'API Reliability',
    difficulty: 'Beginner',
    questionText: 'What is CORS, why do browsers enforce it, and how do you configure it safely in Express?',
    hints: [
      'Explain Same-Origin Policy and preflight OPTIONS requests.',
      'Warn against wildcard * with credentials.'
    ],
    sampleAnswer:
      'Cross-Origin Resource Sharing (CORS) is a browser security mechanism built on top of the Same-Origin Policy that restricts scripts on one origin from reading responses from another unless the server explicitly permits it via Access-Control-Allow-Origin headers. Complex requests trigger an OPTIONS preflight. In Express, configure an explicit allowlist of trusted origins rather than wildcard * when credentials or sensitive endpoints are involved.',
    evaluationKeywords: [
      'same-origin policy',
      'access-control-allow-origin',
      'preflight',
      'options request',
      'trusted origins',
      'credentials',
      'browser security'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Caching & Scalability',
    difficulty: 'Intermediate',
    questionText: 'How does server-side caching (e.g., Redis) improve backend scalability, and what is cache invalidation?',
    hints: [
      'Explain cache-aside pattern, TTL, and reducing database load.',
      'Mention stale data risks and eviction strategies.'
    ],
    sampleAnswer:
      'In-memory stores like Redis sit in front of the primary database to serve frequent read queries with sub-millisecond latency using patterns like cache-aside. This drastically lowers database CPU and I/O load. Cache invalidation ensures stale data is not served after writes by using Time-To-Live (TTL) expiration, explicit key deletion on updates, or write-through policies.',
    evaluationKeywords: [
      'in-memory',
      'cache-aside',
      'latency',
      'database load',
      'ttl',
      'stale data',
      'invalidation'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Error Handling & Validation',
    difficulty: 'Beginner',
    questionText: 'Why must input validation happen on the backend even when the frontend already validates forms?',
    hints: [
      'Explain that attackers can bypass browser UI using curl or Postman.',
      'Mention centralized error responses and schema validation.'
    ],
    sampleAnswer:
      'Frontend validation only improves user experience and can be bypassed completely using curl, Postman, or modified requests. Backend validation is a mandatory security boundary that checks types, lengths, formats, authorization ownership, and file magic bytes before touching the database, returning structured 4xx error responses without leaking internal stack traces.',
    evaluationKeywords: [
      'bypassed',
      'curl postman',
      'security boundary',
      'sanitization',
      'status codes',
      'no stack trace leak',
      'authorization'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'System Design',
    difficulty: 'Advanced',
    questionText: 'How would you implement rate limiting and idempotency for a high-traffic public API?',
    hints: [
      'Discuss token bucket / sliding window algorithms and 429 Too Many Requests.',
      'Explain Idempotency-Key headers for safe retries.'
    ],
    sampleAnswer:
      'Rate limiting protects services from abuse and cascading failures using algorithms like token bucket or sliding window counters (often backed by Redis for distributed instances) and returning HTTP 429 Too Many Requests with Retry-After headers. Idempotency lets clients safely retry failed requests without duplicate side effects by sending a unique Idempotency-Key stored alongside the cached result on the server.',
    evaluationKeywords: [
      'token bucket',
      'sliding window',
      '429 too many requests',
      'redis',
      'idempotency-key',
      'safe retries',
      'duplicate prevention'
    ]
  },
  {
    category: 'Backend Developer',
    subtopic: 'Database Transactions',
    difficulty: 'Advanced',
    questionText: 'What are ACID properties in databases and how do you avoid race conditions on concurrent updates?',
    hints: [
      'Spell out Atomicity, Consistency, Isolation, Durability.',
      'Mention database transactions, optimistic locking, or atomic update operators.'
    ],
    sampleAnswer:
      'ACID stands for Atomicity (all-or-nothing operations), Consistency (valid state transitions), Isolation (concurrent transactions do not corrupt each other), and Durability (committed writes survive crashes). To prevent race conditions like lost updates, use atomic database operators (e.g., MongoDB $inc or findOneAndUpdate), optimistic concurrency control with version numbers, or multi-document transactions.',
    evaluationKeywords: [
      'atomicity',
      'consistency',
      'isolation',
      'durability',
      'race condition',
      'optimistic locking',
      'atomic update'
    ]
  },

  // ======================== 3. PYTHON DEVELOPER (10 questions) ========================
  {
    category: 'Python Developer',
    subtopic: 'Data Structures',
    difficulty: 'Beginner',
    questionText: 'What is the difference between a list, a tuple, and a set in Python?',
    hints: [
      'Compare mutability, ordering, duplicates, and lookup performance.',
      'Mention hash-table lookup for sets.'
    ],
    sampleAnswer:
      'A Python list is ordered, mutable, and allows duplicate elements. A tuple is ordered and immutable, making it faster, safer for fixed records, and usable as a dictionary key if its items are hashable. A set is an unordered collection of unique hashable elements implemented via a hash table, offering average O(1) membership checks and mathematical set operations.',
    evaluationKeywords: [
      'mutable',
      'immutable',
      'ordered',
      'duplicates',
      'unique elements',
      'o(1) lookup',
      'hashable'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Memory & Mutability',
    difficulty: 'Beginner',
    questionText: 'Explain shallow copy versus deep copy in Python and why mutable default arguments are dangerous.',
    hints: [
      'Compare copy.copy() and copy.deepcopy() on nested objects.',
      'Explain when default function arguments are evaluated in Python.'
    ],
    sampleAnswer:
      'A shallow copy creates a new outer container but inserts references to the original nested objects, so mutating a nested list affects both copies. A deep copy recursively duplicates nested objects so they are completely independent. Mutable default arguments (like def f(items=[])) are evaluated once at function definition time rather than per call, causing shared state leaks across calls; use None as the default instead.',
    evaluationKeywords: [
      'shallow copy',
      'nested references',
      'deepcopy',
      'recursive',
      'mutable default',
      'evaluated once',
      'none sentinel'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Decorators & Functions',
    difficulty: 'Intermediate',
    questionText: 'How do Python decorators work and why should you use functools.wraps?',
    hints: [
      'Explain higher-order functions that wrap another callable.',
      'Mention preserving __name__ and __doc__ metadata.'
    ],
    sampleAnswer:
      'A decorator is a higher-order function that takes a function as input, wraps it with extra behavior (such as logging, caching, or authentication checks), and returns a new callable using the @decorator syntax. Using @functools.wraps(func) inside the wrapper copies metadata like __name__, __doc__, and __annotations__ from the original function for debugging and introspection.',
    evaluationKeywords: [
      'higher-order function',
      'wrapper',
      'callable',
      'functools.wraps',
      'metadata',
      '__name__',
      'cross-cutting concern'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Iterators & Generators',
    difficulty: 'Intermediate',
    questionText: 'What are generators in Python and how does yield improve memory efficiency?',
    hints: [
      'Contrast returning a full list with lazy evaluation via yield.',
      'Mention streaming large files or infinite sequences.'
    ],
    sampleAnswer:
      'A generator is a function containing the yield keyword that produces an iterator capable of pausing and resuming its execution state between values. Instead of computing and storing an entire list in memory at once, generators evaluate items lazily one at a time on demand, making them ideal for processing huge datasets, log files, or data pipelines with minimal memory overhead.',
    evaluationKeywords: [
      'yield',
      'lazy evaluation',
      'iterator',
      'memory efficiency',
      'pause and resume',
      'large datasets',
      'on demand'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Object-Oriented Programming',
    difficulty: 'Beginner',
    questionText: 'Explain inheritance, method overriding, and the purpose of super() in Python OOP.',
    hints: [
      'Describe parent/child classes and MRO (Method Resolution Order).',
      'Explain how super() delegates to the next class in the MRO.'
    ],
    sampleAnswer:
      'Inheritance lets a subclass reuse attributes and methods from a base class, while method overriding lets the subclass specialize that behavior. Calling super() invokes the method from the parent or next class in Python’s Method Resolution Order (MRO), which avoids hardcoding parent names and ensures cooperative multiple inheritance works cleanly.',
    evaluationKeywords: [
      'subclass',
      'base class',
      'overriding',
      'super()',
      'method resolution order',
      'mro',
      'multiple inheritance'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Concurrency & GIL',
    difficulty: 'Advanced',
    questionText: 'What is the Global Interpreter Lock (GIL) in CPython and how do threading, asyncio, and multiprocessing differ?',
    hints: [
      'Explain how the GIL affects CPU-bound threads versus I/O-bound threads.',
      'Explain when to pick multiprocessing or asyncio.'
    ],
    sampleAnswer:
      'The GIL in CPython is a mutex ensuring only one thread executes Python bytecode at a time per process, protecting internal memory management. Therefore, Python threading helps I/O-bound tasks (since threads release the GIL during I/O waits) but cannot parallelize CPU-bound Python loops. asyncio provides single-threaded cooperative concurrency for high-throughput I/O, while multiprocessing spawns separate processes with independent interpreters to utilize multiple CPU cores.',
    evaluationKeywords: [
      'cpython mutex',
      'one thread bytecode',
      'i/o-bound',
      'cpu-bound',
      'asyncio',
      'multiprocessing',
      'multiple cores'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Context Managers',
    difficulty: 'Intermediate',
    questionText: 'How does the with statement (context manager) work internally in Python?',
    hints: [
      'Name the __enter__ and __exit__ dunder methods.',
      'Explain resource cleanup even when exceptions occur.'
    ],
    sampleAnswer:
      'The with statement wraps execution using the context management protocol: __enter__() sets up and returns the resource, and __exit__(exc_type, exc_val, exc_tb) guarantees cleanup—such as closing files, database connections, or releasing locks—even if an exception is raised inside the block. Custom context managers can be written as classes or using @contextlib.contextmanager.',
    evaluationKeywords: [
      '__enter__',
      '__exit__',
      'resource cleanup',
      'exception safety',
      'contextlib',
      'file closing',
      'locks'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Algorithms & Complexity',
    difficulty: 'Intermediate',
    questionText: 'How are Python dictionaries implemented and what is the time complexity of common operations?',
    hints: [
      'Mention hash tables, collision handling, and O(1) average lookup.',
      'Note insertion order preservation since Python 3.7.'
    ],
    sampleAnswer:
      'Python dictionaries are implemented using open-addressing compact hash tables. Computing the hash of an immutable key maps directly to a slot, yielding O(1) average time complexity for lookup, insertion, and deletion (with O(n) worst case on severe hash collisions or resizing). Since Python 3.7, dictionaries also preserve key insertion order.',
    evaluationKeywords: [
      'hash table',
      'o(1) average',
      'hashable keys',
      'collisions',
      'open addressing',
      'insertion order',
      'resizing'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Web APIs (FastAPI / Flask)',
    difficulty: 'Intermediate',
    questionText: 'How do FastAPI and Pydantic improve API reliability compared to raw request handling?',
    hints: [
      'Mention Python type hints, automatic request validation, and OpenAPI schema generation.',
      'Compare ASGI async support versus WSGI.'
    ],
    sampleAnswer:
      'FastAPI leverages standard Python type annotations and Pydantic models to automatically parse, coerce, and validate incoming JSON payloads and query parameters before endpoint logic runs, returning structured 422 validation errors on invalid data. Built on Starlette and ASGI, it supports async handlers cleanly and auto-generates interactive OpenAPI/Swagger documentation.',
    evaluationKeywords: [
      'type hints',
      'pydantic validation',
      '422 error',
      'asgi',
      'async',
      'openapi',
      'serialization'
    ]
  },
  {
    category: 'Python Developer',
    subtopic: 'Testing & Environments',
    difficulty: 'Beginner',
    questionText: 'Why are virtual environments used in Python projects and how do pytest fixtures help in testing?',
    hints: [
      'Explain dependency isolation across projects.',
      'Describe reusable setup/teardown and dependency injection in pytest.'
    ],
    sampleAnswer:
      'Virtual environments (venv) isolate project-specific Python packages and versions from the global interpreter so conflicting dependencies between applications do not break builds. Pytest fixtures provide modular, reusable setup and teardown logic (like test database connections or mock clients) injected cleanly by parameter name into test functions.',
    evaluationKeywords: [
      'dependency isolation',
      'version conflicts',
      'venv',
      'requirements.txt',
      'pytest fixtures',
      'setup teardown',
      'reusable'
    ]
  },

  // ======================== 4. DATA ANALYST (10 questions) ========================
  {
    category: 'Data Analyst',
    subtopic: 'SQL Joins',
    difficulty: 'Beginner',
    questionText: 'Explain the differences between INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN in SQL.',
    hints: [
      'Describe which rows are kept when no matching key exists.',
      'Explain what NULL values appear in unmatched columns.'
    ],
    sampleAnswer:
      'INNER JOIN returns only rows with matching keys in both tables. LEFT JOIN returns all rows from the left table and matched rows from the right table, filling unmatched right columns with NULL. RIGHT JOIN mirrors this by keeping all right-table rows. FULL OUTER JOIN keeps all rows from both tables, inserting NULLs wherever a match is missing.',
    evaluationKeywords: [
      'inner join matching',
      'left join all left',
      'right join',
      'full outer join',
      'null values',
      'unmatched rows',
      'join key'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'SQL Filtering & Aggregation',
    difficulty: 'Beginner',
    questionText: 'What is the difference between the WHERE clause and the HAVING clause in SQL?',
    hints: [
      'Focus on execution order relative to GROUP BY.',
      'Mention aggregate functions like COUNT, SUM, or AVG.'
    ],
    sampleAnswer:
      'WHERE filters individual rows before any grouping or aggregation takes place and cannot reference aggregate functions directly. HAVING filters groups after GROUP BY and aggregation have been computed, allowing conditions like HAVING COUNT(*) > 5 or HAVING AVG(salary) > 50000.',
    evaluationKeywords: [
      'before group by',
      'individual rows',
      'after group by',
      'aggregate functions',
      'having filters groups',
      'execution order',
      'count sum avg'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'SQL Window Functions',
    difficulty: 'Intermediate',
    questionText: 'How do SQL window functions differ from GROUP BY, and compare RANK, DENSE_RANK, and ROW_NUMBER.',
    hints: [
      'Note that window functions preserve row-level detail instead of collapsing rows.',
      'Explain how ties are numbered in each ranking function.'
    ],
    sampleAnswer:
      'Unlike GROUP BY, which collapses rows into one summary row per group, window functions (using OVER PARTITION BY / ORDER BY) compute metrics across related rows while preserving every individual row. For tied values: ROW_NUMBER assigns distinct sequential integers (1,2,3), RANK assigns the same rank to ties and skips numbers (1,1,3), and DENSE_RANK assigns the same rank to ties without gaps (1,1,2).',
    evaluationKeywords: [
      'preserve rows',
      'over partition by',
      'row_number unique',
      'rank gaps',
      'dense_rank no gaps',
      'ties',
      'group by collapses'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'Data Cleaning',
    difficulty: 'Beginner',
    questionText: 'How do you identify and handle missing values and outliers during exploratory data analysis?',
    hints: [
      'Consider MCAR/MAR context, imputation vs dropping rows.',
      'Mention IQR or z-score for detecting outliers.'
    ],
    sampleAnswer:
      'First inspect the pattern and percentage of missingness. Depending on domain impact, drop records if negligible, impute numerical fields using median (robust to skew) or mean, use mode or an explicit "Unknown" category for categorical data, or flag missingness. Detect outliers via boxplots, the IQR rule (1.5x IQR), or z-scores, verifying whether they are data-entry errors or genuine extreme observations before capping or keeping them.',
    evaluationKeywords: [
      'imputation',
      'median vs mean',
      'drop rows',
      'iqr',
      'z-score',
      'outliers',
      'domain context'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'Statistics',
    difficulty: 'Intermediate',
    questionText: 'When should you report the median instead of the mean, and what does standard deviation tell you?',
    hints: [
      'Think about skewed distributions like salaries or house prices.',
      'Explain dispersion or spread around the average.'
    ],
    sampleAnswer:
      'Report the median instead of the mean when data is skewed or contains extreme outliers—such as income or transaction values—because outliers pull the mean disproportionately while the median reflects the typical middle value. Standard deviation measures how spread out observations are around the mean; low standard deviation indicates values cluster tightly near the mean, while high values indicate wide dispersion.',
    evaluationKeywords: [
      'skewed distribution',
      'outliers',
      'typical middle value',
      'spread dispersion',
      'mean sensitivity',
      'variance',
      'variability'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'Experimentation & A/B Testing',
    difficulty: 'Advanced',
    questionText: 'How do you design an A/B test and interpret p-value and statistical significance?',
    hints: [
      'Mention null hypothesis, randomization, sample size, and significance level alpha.',
      'Explain Type I error and practical significance.'
    ],
    sampleAnswer:
      'An A/B test defines a primary metric, null hypothesis, and required sample size (via power analysis) before randomly splitting users into control and treatment groups. The p-value measures the probability of observing a difference at least as extreme assuming the null hypothesis is true. If p < alpha (commonly 0.05), we reject the null hypothesis, while still evaluating practical business impact and guardrails rather than p-value alone.',
    evaluationKeywords: [
      'null hypothesis',
      'randomization',
      'sample size',
      'p-value',
      'alpha 0.05',
      'statistical significance',
      'practical significance'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'BI & Visualization',
    difficulty: 'Beginner',
    questionText: 'How do you choose the right chart type for comparisons, trends over time, and distributions?',
    hints: [
      'Match bar charts, line charts, histograms/boxplots, and scatter plots to analytical tasks.',
      'Warn against cluttered pie charts.'
    ],
    sampleAnswer:
      'Use bar or column charts for comparing discrete categories, line charts for continuous trends over time, histograms or box plots for showing variable distributions and outliers, and scatter plots for relationships between two numerical variables. Avoid pie charts when there are more than a few categories because human eyes compare lengths more accurately than angles.',
    evaluationKeywords: [
      'bar chart comparisons',
      'line chart time trend',
      'histogram distribution',
      'scatter correlation',
      'avoid many pie slices',
      'clarity'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'Excel & Power BI',
    difficulty: 'Intermediate',
    questionText: 'Explain the star schema data model in Power BI and the difference between a calculated column and a DAX measure.',
    hints: [
      'Distinguish fact tables from dimension tables.',
      'Explain row context (at refresh) versus filter context (at query time).'
    ],
    sampleAnswer:
      'A star schema organizes a central fact table (numeric transactions/events) surrounded by denormalized dimension tables (dates, products, customers), optimizing query speed and filter propagation. Calculated columns are computed row-by-row at data refresh and stored in memory, whereas DAX measures are evaluated dynamically at report interaction time using the active filter context, saving memory and supporting dynamic aggregations.',
    evaluationKeywords: [
      'fact table',
      'dimension table',
      'star schema',
      'row context',
      'filter context',
      'dynamic evaluation',
      'memory'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'SQL Performance & CTEs',
    difficulty: 'Intermediate',
    questionText: 'What is a Common Table Expression (CTE) and how does it compare to a subquery?',
    hints: [
      'Mention the WITH syntax, readability, and recursive queries.',
      'Compare maintainability in multi-step analytical queries.'
    ],
    sampleAnswer:
      'A CTE (defined using the WITH keyword) creates a named temporary result set scoped to a single SQL statement. Compared to deeply nested subqueries, CTEs make multi-step transformations dramatically easier to read, debug, and reuse within the same query, and they also enable recursive queries for hierarchical data such as org charts or category trees.',
    evaluationKeywords: [
      'with clause',
      'temporary result set',
      'readability',
      'maintainability',
      'nested subqueries',
      'recursive cte',
      'reusable'
    ]
  },
  {
    category: 'Data Analyst',
    subtopic: 'Data Integrity',
    difficulty: 'Advanced',
    questionText: 'Explain correlation versus causation and how confounding variables can mislead stakeholders.',
    hints: [
      'Give an example where two variables move together due to a hidden third factor.',
      'Mention controlled experiments or segmentation.'
    ],
    sampleAnswer:
      'Correlation measures statistical association between two variables, whereas causation means changing one variable directly produces a change in the other. A confounding variable (lurking factor) can influence both variables simultaneously, creating a misleading spurious correlation. Analysts address this through controlled A/B experiments, multivariate regression, or segmenting data across confounders before making causal claims.',
    evaluationKeywords: [
      'statistical association',
      'direct cause',
      'confounding variable',
      'spurious correlation',
      'controlled experiment',
      'segmentation'
    ]
  },

  // ======================== 5. MACHINE LEARNING (10 questions) ========================
  {
    category: 'Machine Learning',
    subtopic: 'Supervised vs Unsupervised Learning',
    difficulty: 'Beginner',
    questionText: 'What is the difference between supervised, unsupervised, and reinforcement learning?',
    hints: [
      'Contrast labelled training targets, unlabelled clustering/structure, and reward feedback.',
      'Give one real example for each.'
    ],
    sampleAnswer:
      'Supervised learning trains on labelled input-output pairs to predict labels or continuous values (e.g., spam classification or house price regression). Unsupervised learning discovers hidden structure in unlabelled data such as customer segmentation via clustering or dimensionality reduction. Reinforcement learning trains an agent through trial-and-error interactions with an environment to maximize cumulative rewards.',
    evaluationKeywords: [
      'labelled data',
      'classification regression',
      'unlabelled data',
      'clustering',
      'agent environment',
      'reward',
      'patterns'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Bias-Variance Tradeoff',
    difficulty: 'Intermediate',
    questionText: 'Explain overfitting, underfitting, and the bias-variance tradeoff.',
    hints: [
      'Connect high bias to underfitting and high variance to overfitting.',
      'List techniques like regularization, cross-validation, and more data.'
    ],
    sampleAnswer:
      'Underfitting (high bias) occurs when a model is too simple to capture underlying patterns, performing poorly on both training and validation data. Overfitting (high variance) occurs when a model memorizes training noise and fails to generalize to unseen data. The bias-variance tradeoff balances model complexity to minimize total error using cross-validation, L1/L2 regularization, pruning, dropout, or gathering more training data.',
    evaluationKeywords: [
      'high bias underfitting',
      'high variance overfitting',
      'generalization',
      'training vs validation',
      'regularization',
      'cross-validation',
      'model complexity'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Evaluation Metrics',
    difficulty: 'Intermediate',
    questionText: 'Why is accuracy misleading on imbalanced datasets, and how do precision, recall, and F1-score help?',
    hints: [
      'Imagine 99% negative class fraud detection.',
      'Define false positives vs false negatives and harmonic mean.'
    ],
    sampleAnswer:
      'On an imbalanced dataset (such as 99% legitimate and 1% fraudulent transactions), predicting every sample as negative achieves 99% accuracy while catching zero fraud. Precision measures how many predicted positives are truly positive (controlling false positives), Recall measures how many actual positives were detected (controlling false negatives), and F1-score is their harmonic mean, providing a balanced metric alongside PR-AUC.',
    evaluationKeywords: [
      'class imbalance',
      'false positives',
      'false negatives',
      'precision',
      'recall',
      'f1-score',
      'harmonic mean'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Data Leakage & Preprocessing',
    difficulty: 'Intermediate',
    questionText: 'What is data leakage in ML pipelines and how do you prevent it during scaling or imputation?',
    hints: [
      'Explain why fitting scalers before train-test splitting leaks test statistics.',
      'Mention scikit-learn Pipeline.'
    ],
    sampleAnswer:
      'Data leakage happens when information from outside the training split—such as test-set distribution or target-derived features—influences model training, causing overly optimistic validation scores that fail in production. Prevent leakage by splitting data first, fitting scalers, encoders, and imputers strictly on the training fold inside a Pipeline, and applying transform() only to validation/test folds.',
    evaluationKeywords: [
      'train-test split',
      'fit on train only',
      'test distribution',
      'pipeline',
      'optimistic validation',
      'preprocessing',
      'production failure'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Natural Language Processing',
    difficulty: 'Intermediate',
    questionText: 'How does TF-IDF work and how is cosine similarity used to compare text documents?',
    hints: [
      'Break down Term Frequency and Inverse Document Frequency.',
      'Explain measuring the angle between vector representations.'
    ],
    sampleAnswer:
      'TF-IDF weights words by how frequently they appear in a document (Term Frequency) multiplied by how rare they are across the corpus (Inverse Document Frequency), down-weighting common stop words and highlighting distinctive terms. Converting texts into TF-IDF vectors allows cosine similarity to compute the cosine of the angle between vectors (from 0 to 1), measuring topical overlap independently of document length.',
    evaluationKeywords: [
      'term frequency',
      'inverse document frequency',
      'rare terms',
      'stop words',
      'vector representation',
      'cosine similarity',
      'document length'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Tree Ensembles',
    difficulty: 'Intermediate',
    questionText: 'Compare Random Forest (bagging) and Gradient Boosting (e.g., XGBoost).',
    hints: [
      'Compare parallel independent trees vs sequential residual correction.',
      'Mention variance reduction vs bias reduction.'
    ],
    sampleAnswer:
      'Random Forest uses bagging: it builds many deep decision trees independently in parallel on bootstrapped samples and random feature subsets, averaging predictions to reduce variance. Gradient Boosting builds shallow trees sequentially where each new tree predicts and corrects the residual errors of the combined prior ensemble, primarily reducing bias and achieving strong accuracy when tuned carefully to prevent overfitting.',
    evaluationKeywords: [
      'bagging',
      'parallel trees',
      'bootstrap',
      'reduce variance',
      'boosting',
      'sequential',
      'residual errors'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Optimization',
    difficulty: 'Beginner',
    questionText: 'What is gradient descent, and what happens if the learning rate is too high or too low?',
    hints: [
      'Mention minimizing the loss function iteratively using gradients.',
      'Compare slow convergence against overshooting or divergence.'
    ],
    sampleAnswer:
      'Gradient descent is an optimization algorithm that iteratively updates model parameters in the opposite direction of the loss function’s gradient to reach a minimum. If the learning rate is too small, training converges extremely slowly or gets stuck; if it is too large, parameter updates overshoot the minimum and cause oscillations or divergence.',
    evaluationKeywords: [
      'loss function',
      'gradient',
      'iterative update',
      'learning rate',
      'slow convergence',
      'overshoot',
      'divergence'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Regularization',
    difficulty: 'Intermediate',
    questionText: 'Explain L1 (Lasso) versus L2 (Ridge) regularization in linear models.',
    hints: [
      'Compare absolute weight penalty versus squared weight penalty.',
      'Note which produces sparse feature selection.'
    ],
    sampleAnswer:
      'Regularization adds a penalty term to the loss function to discourage overly large weights and reduce overfitting. L1 (Lasso) penalizes the sum of absolute weight values, driving weaker feature weights exactly to zero and performing automatic feature selection. L2 (Ridge) penalizes the sum of squared weights, shrinking correlated weights smoothly toward zero without eliminating them completely.',
    evaluationKeywords: [
      'penalty term',
      'l1 lasso',
      'absolute values',
      'sparse feature selection',
      'l2 ridge',
      'squared weights',
      'overfitting'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Deep Learning',
    difficulty: 'Advanced',
    questionText: 'What causes vanishing gradients in deep neural networks, and how do ReLU, skip connections, and normalization help?',
    hints: [
      'Explain repeated multiplication of small derivatives during backpropagation.',
      'Mention sigmoid saturation, ReLU, ResNet skip connections, and BatchNorm/LayerNorm.'
    ],
    sampleAnswer:
      'During backpropagation, gradients are multiplied layer-by-layer via the chain rule; activations like sigmoid or tanh saturate near zero derivatives, causing early-layer gradients to shrink exponentially and halt learning. Using ReLU (constant gradient of 1 for positive inputs), residual skip connections that provide direct gradient highways, proper weight initialization, and Batch/Layer Normalization keeps gradients healthy across deep networks.',
    evaluationKeywords: [
      'backpropagation',
      'chain rule',
      'sigmoid saturation',
      'relu',
      'skip connections',
      'normalization',
      'early layers'
    ]
  },
  {
    category: 'Machine Learning',
    subtopic: 'Transformers & LLMs',
    difficulty: 'Advanced',
    questionText: 'How does the self-attention mechanism work in Transformers and what are its limitations for long contexts?',
    hints: [
      'Mention Query, Key, Value projections and attention weights.',
      'Discuss O(n^2) memory/compute scaling with sequence length.'
    ],
    sampleAnswer:
      'Self-attention projects each token into Query, Key, and Value vectors and computes scaled dot products between Queries and all Keys (followed by softmax) to weight how much every token attends to every other token in context. While this captures long-range dependencies in parallel without recurrence, computing full pairwise attention scales quadratically O(n²) in time and memory with sequence length.',
    evaluationKeywords: [
      'query key value',
      'scaled dot product',
      'softmax weights',
      'long-range dependencies',
      'parallel',
      'quadratic complexity',
      'sequence length'
    ]
  },

  // ======================== 6. CYBERSECURITY (10 questions) ========================
  {
    category: 'Cybersecurity',
    subtopic: 'Network Fundamentals',
    difficulty: 'Beginner',
    questionText: 'Explain the difference between symmetric and asymmetric encryption and how HTTPS uses both.',
    hints: [
      'Compare shared secret key speed vs public/private key pairs.',
      'Describe the TLS handshake exchanging a symmetric session key.'
    ],
    sampleAnswer:
      'Symmetric encryption (e.g., AES) uses a single shared secret key for fast bulk encryption and decryption, while asymmetric encryption (e.g., RSA or ECC) uses mathematically linked public and private keys, solving key distribution at higher computational cost. HTTPS (TLS) combines both: during the handshake, asymmetric cryptography authenticates the server and safely establishes a shared symmetric session key used to encrypt subsequent traffic efficiently.',
    evaluationKeywords: [
      'shared secret key',
      'public private key',
      'aes',
      'tls handshake',
      'session key',
      'authentication',
      'performance'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Application Security',
    difficulty: 'Beginner',
    questionText: 'What is SQL Injection and how do parameterized queries prevent it?',
    hints: [
      'Explain string concatenation mixing SQL code and user data.',
      'Describe how prepared statements separate query structure from parameters.'
    ],
    sampleAnswer:
      'SQL Injection occurs when untrusted user input is concatenated directly into SQL query strings, allowing attackers to alter query logic, bypass authentication, or exfiltrate database tables. Parameterized queries (prepared statements) compile the SQL template separately and bind user inputs strictly as typed data values, ensuring injected SQL keywords are never parsed as executable commands.',
    evaluationKeywords: [
      'string concatenation',
      'untrusted input',
      'alter query logic',
      'parameterized queries',
      'prepared statements',
      'separate code and data',
      'least privilege'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Security Principles',
    difficulty: 'Beginner',
    questionText: 'Explain the CIA Triad and Principle of Least Privilege with practical examples.',
    hints: [
      'Define Confidentiality, Integrity, and Availability.',
      'Explain granting users or services only minimum required permissions.'
    ],
    sampleAnswer:
      'The CIA Triad consists of Confidentiality (protecting data from unauthorized access via encryption and access control), Integrity (ensuring data cannot be tampered with undetected via hashing and signatures), and Availability (keeping systems accessible via redundancy and DDoS protection). The Principle of Least Privilege grants each user, process, or API token only the minimal permissions needed for its task, reducing blast radius if compromised.',
    evaluationKeywords: [
      'confidentiality',
      'integrity',
      'availability',
      'encryption',
      'hashing',
      'minimal permissions',
      'blast radius'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Web Security',
    difficulty: 'Intermediate',
    questionText: 'Compare CSRF (Cross-Site Request Forgery) and XSS, and explain how to prevent CSRF.',
    hints: [
      'Contrast forging authenticated requests from another site vs executing malicious JS.',
      'Mention SameSite cookies, anti-CSRF tokens, and Origin checks.'
    ],
    sampleAnswer:
      'XSS injects and runs malicious JavaScript inside the trusted site’s origin, whereas CSRF tricks an authenticated victim’s browser into sending unintended state-changing requests to a target site that automatically attaches cookies. Defend against CSRF using SameSite=Lax or Strict cookies, unpredictable per-session anti-CSRF tokens validated on mutating routes, and verifying Origin/Sec-Fetch-Site headers.',
    evaluationKeywords: [
      'forged request',
      'automatic cookies',
      'xss executes script',
      'samesite cookie',
      'csrf token',
      'origin validation',
      'state-changing'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Authentication Security',
    difficulty: 'Intermediate',
    questionText: 'Why is salted password hashing (bcrypt/Argon2) preferred over SHA-256 for storing passwords?',
    hints: [
      'Think about GPU cracking speed and identical passwords across users.',
      'Mention memory-hard / adaptive cost functions.'
    ],
    sampleAnswer:
      'General-purpose hashes like SHA-256 are designed to be ultra-fast, allowing attackers with GPUs to test billions of guesses per second, and unsalted hashes fall to precomputed rainbow tables. Slow, adaptive key-derivation functions like bcrypt or Argon2 embed unique random salts per password (defeating rainbow tables) and enforce high compute/memory work factors that drastically slow brute-force cracking.',
    evaluationKeywords: [
      'fast hash gpu',
      'rainbow tables',
      'unique salt',
      'slow adaptive',
      'work factor',
      'argon2 bcrypt',
      'brute force'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Network & Linux',
    difficulty: 'Intermediate',
    questionText: 'How does the TCP three-way handshake work, and how can a SYN flood attack exploit it?',
    hints: [
      'Walk through SYN, SYN-ACK, ACK.',
      'Explain half-open connections exhausting backlog queues and SYN cookies.'
    ],
    sampleAnswer:
      'A TCP connection begins with a three-way handshake: the client sends SYN, the server allocates state and replies SYN-ACK, and the client confirms with ACK. In a SYN flood DoS attack, attackers send massive volumes of spoofed SYN packets without completing the final ACK, exhausting the server’s half-open connection queue. Mitigations include SYN cookies, backlog tuning, and rate-limiting firewalls.',
    evaluationKeywords: [
      'syn',
      'syn-ack',
      'ack',
      'half-open',
      'connection queue',
      'denial of service',
      'syn cookies'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Linux Hardening',
    difficulty: 'Beginner',
    questionText: 'Explain Linux file permissions (rwx, chmod) and risks of running services as root.',
    hints: [
      'Describe owner, group, others and octal notation like 640 or 755.',
      'Explain privilege escalation impact if a root service is exploited.'
    ],
    sampleAnswer:
      'Linux file permissions control read (4), write (2), and execute (1) access separately for Owner, Group, and Others (e.g., chmod 600 restricts a private key to the owner only). Running web servers or application processes as root violates least privilege: any remote code execution vulnerability immediately grants an attacker full system control instead of confining them to an unprivileged service user.',
    evaluationKeywords: [
      'owner group others',
      'read write execute',
      'chmod',
      'least privilege',
      'remote code execution',
      'full system control',
      'unprivileged user'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Threat Modeling & OWASP',
    difficulty: 'Intermediate',
    questionText: 'What is Broken Object Level Authorization (IDOR) in APIs and how do you fix it?',
    hints: [
      'Explain changing an ID in URL/body to access another user’s record.',
      'Emphasize server-side ownership checks using the authenticated JWT user ID.'
    ],
    sampleAnswer:
      'Insecure Direct Object Reference (IDOR / Broken Object Level Authorization) occurs when an API accepts a resource identifier (like /api/feedback/123) and returns or modifies data without verifying that the authenticated user owns or is authorized for that object. Always enforce server-side ownership checks comparing the resource’s userId against the verified token user ID (req.user.id), rather than relying on obfuscated IDs.',
    evaluationKeywords: [
      'object identifier',
      'ownership check',
      'authenticated user',
      'unauthorized access',
      'server-side authorization',
      'broken object level',
      'not client trust'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Incident Response & Logging',
    difficulty: 'Advanced',
    questionText: 'What are the key phases of Incident Response and what security details should never be logged?',
    hints: [
      'Reference NIST phases: Preparation, Detection/Analysis, Containment, Eradication/Recovery, Post-Incident.',
      'Warn against logging passwords, JWTs, or PII.'
    ],
    sampleAnswer:
      'Standard incident response (NIST SP 800-61) spans Preparation, Detection and Analysis, Containment, Eradication and Recovery, and Post-Incident Lessons Learned. While audit logs should capture timestamps, event types, actor IDs, and source IPs for forensics, systems must never log plaintext passwords, JWTs, session cookies, API secrets, or sensitive PII so log compromises do not trigger account takeovers.',
    evaluationKeywords: [
      'preparation',
      'detection analysis',
      'containment',
      'eradication recovery',
      'lessons learned',
      'never log secrets',
      'audit trail'
    ]
  },
  {
    category: 'Cybersecurity',
    subtopic: 'Zero Trust & Defense in Depth',
    difficulty: 'Advanced',
    questionText: 'What is Zero Trust architecture and how does Defense in Depth complement it?',
    hints: [
      'Explain "never trust, always verify" regardless of network location.',
      'Describe layered independent security controls.'
    ],
    sampleAnswer:
      'Zero Trust rejects implicit trust based on internal network perimeter; every user, device, and microservice request must be continuously authenticated, authorized, and encrypted with least-privilege access. Defense in Depth complements this by layering independent controls—such as WAFs, input validation, parameterized queries, isolated containers, and audit monitoring—so a breach in one layer does not compromise the entire system.',
    evaluationKeywords: [
      'never trust always verify',
      'microsegmentation',
      'continuous authentication',
      'no implicit perimeter',
      'layered controls',
      'least privilege',
      'blast radius'
    ]
  }
];

async function seedQuestions() {
  try {
    await connectDB();

    let inserted = 0;
    let updated = 0;

    for (const q of sampleQuestions) {
      const existing = await Question.findOne({
        category: q.category,
        questionText: q.questionText,
      });

      if (existing) {
        existing.subtopic = q.subtopic;
        existing.difficulty = q.difficulty;
        existing.hints = q.hints;
        existing.sampleAnswer = q.sampleAnswer;
        existing.evaluationKeywords = q.evaluationKeywords;
        await existing.save();
        updated += 1;
      } else {
        await Question.create(q);
        inserted += 1;
      }
    }

    const total = await Question.countDocuments();
    console.log(
      `Seed complete: ${inserted} inserted, ${updated} updated. Total questions in MongoDB: ${total}`
    );
    process.exit(0);
  } catch (err) {
    console.error('Error seeding questions:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  seedQuestions();
}

module.exports = { sampleQuestions, seedQuestions };
