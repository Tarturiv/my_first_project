const TestRunner = {
    passed: 0,
    failed: 0,
    results: [],

    assert(condition, name, detail = '') {
        if (condition) {
            this.passed++;
            this.results.push({ name, ok: true, detail });
            console.log(`%c✓ ${name}`, 'color: #27ae60; font-weight: bold;', detail);
        } else {
            this.failed++;
            this.results.push({ name, ok: false, detail });
            console.error(`✗ ${name}`, detail);
        }
    },

    assertEqual(actual, expected, name) {
        this.assert(
            actual === expected,
            name,
            `ожидали ${expected}, получили ${actual}`
        );
    },

    async assertRejects(promise, name) {
        try {
            await promise;
            this.assert(false, name, 'промис не отклонён, хотя должен был');
        } catch (e) {
            this.assert(true, name, `отклонён: ${e.message}`);
        }
    },

    summary() {
        const total = this.passed + this.failed;
        console.log(
            `%c🧪 Тесты: ${this.passed}/${total} пройдено, ${this.failed} провалено`,
            this.failed === 0
                ? 'color: #27ae60; font-size: 14px; font-weight: bold;'
                : 'color: #e74c3c; font-size: 14px; font-weight: bold;'
        );
        this.renderToPage();
        return { total, passed: this.passed, failed: this.failed };
    },

    renderToPage() {
        const section = document.getElementById('tasks-section');
        if (!section) return;

        const old = document.getElementById('test-results-block');
        if (old) old.remove();

        const block = document.createElement('div');
        block.id = 'test-results-block';
        block.className = 'task-area';

        let html = `<h3>🧪 Результаты тестов (${this.passed}/${this.passed + this.failed})</h3>`;
        this.results.forEach(r => {
            html += `<div class="test-result ${r.ok ? 'test-success' : 'test-failure'}">` +
                `<strong>${r.ok ? '✓' : '✗'} ${r.name}</strong>` +
                (r.detail ? `<div style="font-size:0.85em;color:#666;">${r.detail}</div>` : '') +
                `</div>`;
        });
        block.innerHTML = html;
        section.appendChild(block);
    }
};

async function runFetchTests() {
    console.log('%c🚀 Запуск тестов Fetch API...', 'color:#3498db;font-weight:bold;');

    const { assert, assertEqual, assertRejects } = TestRunner;

    //Тест 1: базовый GET
    try {
        const res = await fetch(`${API_BASE_URL}/posts/1`);
        assert(res.ok, 'GET /posts/1: response.ok === true');
        assertEqual(res.status, 200, 'GET /posts/1: status === 200');

        const data = await res.json();
        assertEqual(data.id, 1, 'GET /posts/1: data.id === 1');
        assert(typeof data.title === 'string', 'GET /posts/1: title — строка');
    } catch (e) {
        assert(false, 'GET /posts/1', e.message);
    }

    //Тест 2: POST
    try {
        const res = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Test', body: 'Test', userId: 1 })
        });
        assertEqual(res.status, 201, 'POST /posts: status === 201');
        const data = await res.json();
        assert(typeof data.id !== 'undefined', 'POST /posts: возвращён id');
        assertEqual(data.title, 'Test', 'POST /posts: title сохранён в ответе');
    } catch (e) {
        assert(false, 'POST /posts', e.message);
    }

    //Тест 3: PUT
    try {
        const res = await fetch(`${API_BASE_URL}/posts/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: 1, title: 'Updated', body: 'x', userId: 1 })
        });
        assert(res.ok, 'PUT /posts/1: response.ok === true');
        const data = await res.json();
        assertEqual(data.title, 'Updated', 'PUT /posts/1: title обновлён');
    } catch (e) {
        assert(false, 'PUT /posts/1', e.message);
    }

    //Тест 4: PATCH
    try {
        const res = await fetch(`${API_BASE_URL}/posts/1`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Patched' })
        });
        assert(res.ok, 'PATCH /posts/1: response.ok === true');
        const data = await res.json();
        assertEqual(data.title, 'Patched', 'PATCH /posts/1: title изменён');
    } catch (e) {
        assert(false, 'PATCH /posts/1', e.message);
    }

    //Тест 5: DELETE
    try {
        const res = await fetch(`${API_BASE_URL}/posts/1`, { method: 'DELETE' });
        assert(res.ok, 'DELETE /posts/1: response.ok === true');
        assertEqual(res.status, 200, 'DELETE /posts/1: status === 200');
    } catch (e) {
        assert(false, 'DELETE /posts/1', e.message);
    }

    //Тест 6: 404
    try {
        const res = await fetch(`${API_BASE_URL}/nonexistent-endpoint`);
        assertEqual(res.status, 404, 'GET несуществующего: status === 404');
        assert(!res.ok, 'GET несуществующего: response.ok === false');
        assert(
            res.status >= 400,
            'HTTP-ошибка не отклоняет промис (нужна ручная проверка response.ok)'
        );
    } catch (e) {
        assert(false, 'GET несуществующего', e.message);
    }

    //Тест 7: сетевая ошибка
    await assertRejects(
        fetch('https://nonexistent-domain-xyz.test/data'),
        'Сетевая ошибка отклоняет промис'
    );

    //Тест 8: AbortController
    try {
        const controller = new AbortController();
        controller.abort();
        await fetch(`${API_BASE_URL}/posts/1`, { signal: controller.signal });
        assert(false, 'AbortController: запрос должен быть отменён');
    } catch (e) {
        assert(
            e.name === 'AbortError',
            'AbortController: получен AbortError',
            `name=${e.name}`
        );
    }

    //Тест 9: заголовки ответа
    try {
        const res = await fetch(`${API_BASE_URL}/posts/1`);
        const ct = res.headers.get('content-type') || '';
        assert(
            ct.includes('application/json'),
            'Content-Type ответа содержит application/json',
            ct
        );
    } catch (e) {
        assert(false, 'Заголовки ответа', e.message);
    }

    //Тест 10: Promise.all
    try {
        const results = await Promise.all([
            fetch(`${API_BASE_URL}/posts/1`).then(r => r.json()),
            fetch(`${API_BASE_URL}/users/1`).then(r => r.json())
        ]);
        assertEqual(results.length, 2, 'Promise.all: 2 результата');
        assert(results[0].id === 1 && results[1].id === 1, 'Promise.all: id совпадают');
    } catch (e) {
        assert(false, 'Promise.all', e.message);
    }

    //Тест 11: типы данных из JSON
    try {
        const res = await fetch(`${API_BASE_URL}/users`);
        const users = await res.json();
        assert(Array.isArray(users), 'GET /users: возвращает массив');
        assert(users.length > 0, 'GET /users: массив не пуст');
        assert(typeof users[0].email === 'string', 'user[0].email — строка');
    } catch (e) {
        assert(false, 'GET /users', e.message);
    }

    //Тест 12: FormData
    try {
        const fd = new FormData();
        fd.append('title', 'Test');
        const res = await fetch(`${API_BASE_URL}/posts`, {
            method: 'POST',
            body: fd
        });
        assert(res.ok, 'FormData POST: response.ok === true');
    } catch (e) {
        assert(false, 'FormData POST', e.message);
    }

    // Итоги
    const summary = TestRunner.summary();
    return summary;
}

// Автозапуск через 1.5 с после загрузки (чтобы DOM успел отрисоваться)
window.addEventListener('load', () => {
    setTimeout(() => {
        if (document.getElementById('tasks-section')) {
            runFetchTests();
        }
    }, 1500);
});

// Ручной запуск из консоли
window.runFetchTests = runFetchTests;