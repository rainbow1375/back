const express = require('express');
const cors = require('cors');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3001;

// CORS 설정
app.use(cors());
app.use(express.json());

// 메모리 기반 데이터 저장소
let todos = [];
let nextId = 1;

// GET /todos - 모든 할 일 조회
app.get('/todos', (req, res) => {
  try {
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// POST /todos - 새 할 일 추가
app.post('/todos', (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: '할 일 텍스트가 필요합니다' });
    }
    const newTodo = {
      id: nextId++,
      text: text.trim(),
      completed: false
    };
    todos.unshift(newTodo); // 최신 항목을 위로
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// PATCH /todos/:id - 할 일 완료 상태 토글
app.patch('/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { completed } = req.body;
    const todoIndex = todos.findIndex(t => t.id === parseInt(id));
    if (todoIndex === -1) {
      return res.status(404).json({ error: '할 일을 찾을 수 없습니다' });
    }
    todos[todoIndex].completed = completed;
    res.json(todos[todoIndex]);
  } catch (error) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// DELETE /todos/:id - 할 일 삭제
app.delete('/todos/:id', (req, res) => {
  try {
    const { id } = req.params;
    const todoIndex = todos.findIndex(t => t.id === parseInt(id));
    if (todoIndex === -1) {
      return res.status(404).json({ error: '할 일을 찾을 수 없습니다' });
    }
    todos.splice(todoIndex, 1);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: '서버 오류' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`서버가 http://localhost:${PORT}에서 실행 중입니다`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`포트 ${PORT}가 이미 사용 중입니다. 다른 터미널에서 실행 중인 서버를 종료하거나 PORT 환경변수를 변경하세요.`);
    process.exit(1);
  }
  console.error('서버 오류:', error);
  process.exit(1);
});