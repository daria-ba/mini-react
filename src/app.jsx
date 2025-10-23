import { h, Fragment } from "./mini-react/core.js";
import { mount, useState, useEffect } from "./mini-react/hooks.js";
import Button from "./ui/Button.jsx";
import TextInput from "./ui/TextInput.jsx";
import Card from "./ui/Card.jsx";

function Header({ title, sub }) {
  return (
    <header className="header">
      <h1 className="title">{title}</h1>
      {sub && <p className="sub">{sub}</p>}
    </header>
  );
}

function List({ items }) {
  if (!items.length) return <p className="empty-list">Ничего не найдено</p>;
  return (
    <ul className="list">
      {items.map((item) => (
        <li key={item} className="li">
          {item}
        </li>
      ))}
    </ul>
  );
}

function Search() {
  const all = ["apple", "banana", "pear", "orange", "apricot", "avocado"];
  const [searchItem, setSearchItem] = useState("");

  const filtered = all.filter((x) =>
    x.toLowerCase().includes(searchItem.toLowerCase()),
  );

  return (
    <>
      <h2 className="h2">Поиск</h2>
      <div className="row">
        <TextInput
          value={searchItem}
          onInput={setSearchItem}
          placeholder="Начните печатать…"
          data-focus-key="search"
        />

        <Button
          children={"Сброс"}
          kind="ghost"
          onClick={() => setSearchItem("")}
        />
      </div>
      <List items={filtered} />
    </>
  );
}

function TodoItem({ id, text, done, onRemove, isDone }) {
  return (
    <li className="todo-item">
      <span className={`todo-text${done ? " is-done" : ""}`}>{text}</span>
      <Button children={"Готово"} kind="ghost" onClick={() => isDone(id)} />
      <Button children={"X"} kind="ghost" onClick={() => onRemove(id)} />
    </li>
  );
}

function TodoApp() {
  const STORAGE_KEY = "todos";

  const [todos, setTodos] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [status, setStatus] = useState("all");
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {}
  }, [todos]);

  const add = () => {
    const task = text.trim();
    if (!task) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: task, done: true }]);
    setText("");
  };

  const remove = (id) => {
    setTodos((prev) => prev.filter((task) => task.id !== id));
  };

  const filteredTasks = todos.filter((task) =>
    status === "all" ? true : status === "active" ? !task.done : task.done,
  );

  const isDone = (id) => {
    setTodos((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  };

  return (
    <>
      <h2 className="h2">Todo</h2>
      <div className="row">
        <TextInput
          value={text}
          onInput={setText}
          placeholder="Новая задача…"
          data-focus-key="todo-input"
        />
        <Button children={"Добавить"} onClick={add} disabled={!text.trim()} />
      </div>
      <Button
        children={"Все"}
        onClick={() => setStatus("all")}
        disabled={status === "all"}
      />
      <Button
        children={"Активные"}
        onClick={() => setStatus("active")}
        disabled={status === "active"}
      />
      <Button
        children={"Выполненные"}
        onClick={() => setStatus("done")}
        disabled={status === "done"}
      />
      {todos.length === 0 ? (
        <p className="empty-list">Пока пусто</p>
      ) : (
        <ul className="todo-list">
          {filteredTasks.map((t) => (
            <TodoItem
              key={t.id}
              {...t}
              done={t.done}
              onRemove={remove}
              isDone={isDone}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function Clock() {
  const [t, setT] = useState(() => new Date().toLocaleTimeString());
  useEffect(() => {
    const id = setInterval(() => setT(new Date().toLocaleTimeString()), 1000);
    return () => {
      clearInterval(id);
    };
  }, []);
  return <p className="clock">{t}</p>;
}

function ThemeColor() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const isDark = saved === "dark";
      setDark(isDark);
      document.body.classList.toggle("dark", isDark);
    } catch {}
  }, []);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  const changeTheme = () => setDark((dark) => !dark);

  return (
    <div className="theme">
      <Button
        children={`${dark ? "Тёмная" : "Светлая"}`}
        onClick={changeTheme}
        aria-pressed={dark}
      />
    </div>
  );
}

export default function App() {
  return (
    <>
      <div className="body">
        <Header title="Mini-React: дз, Башорина Дарья" />
        <ThemeColor />
        <Card children={<Search />} />
        <Card children={<TodoApp />} />
      </div>
    </>
  );
}

export function bootstrap() {
  const root = document.getElementById("app-root");
  mount(<App />, root);
  mount(<Clock />, document.getElementById("clock-root"));
}
