import React, { useState, useEffect, useMemo, useCallback } from "react";
import api from "./services/api";
import TaskForm from "./components/TaskForm";
import TaskCard from "./components/TaskCard";
import AuthForm from "./components/AuthForm";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Todas");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("dueDate");
  const [fetchError, setFetchError] = useState("");
  const [announcement, setAnnouncement] = useState("");

  // Correção de Segurança: Verifica se o usuário E o token existem antes de restaurar a sessão
  useEffect(() => {
    const storedUser = localStorage.getItem("@App:user");
    const storedToken = localStorage.getItem("@App:token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    } else {
      // Limpa dados órfãos caso um falte para evitar requisições 401 que quebrem o app
      handleLogout();
    }
  }, []);

  // Busca as tarefas apenas quando o usuário estiver validado e autenticado
  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setFetchError("");
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      console.error("Erro ao buscar tarefas:", error);
      setFetchError("Não foi possível carregar as tarefas. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("@App:token");
    localStorage.removeItem("@App:user");
    setUser(null);
    setTasks([]);
  };

  const handleCreateTask = async (taskData) => {
    const response = await api.post("/tasks", taskData);
    setTasks((prevTasks) => [response.data, ...prevTasks]);
    setAnnouncement("Tarefa criada com sucesso.");
  };

  const handleUpdateTask = useCallback((updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
    setAnnouncement(`Status da tarefa ${updatedTask.title} atualizado.`);
  }, []);

  const handleDeleteTask = useCallback((taskId) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
    setAnnouncement("Tarefa excluída.");
  }, []);

  const stats = useMemo(() => {
    const counts = { total: tasks.length, concluida: 0, pendente: 0, emAndamento: 0 };

    tasks.forEach((task) => {
      if (task.status === "Concluída") counts.concluida++;
      else if (task.status === "Pendente") counts.pendente++;
      else if (task.status === "Em andamento") counts.emAndamento++;
    });

    return counts;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
    const matchingTasks = tasks.filter((task) => {
      const matchesFilter = filter === "Todas" || task.status === filter;
      const searchableText = `${task.title} ${task.description || ""}`.toLocaleLowerCase("pt-BR");
      return matchesFilter && searchableText.includes(normalizedSearch);
    });

    return [...matchingTasks].sort((first, second) => {
      if (sortBy === "title") {
        return first.title.localeCompare(second.title, "pt-BR");
      }

      if (!first.dueDate) return 1;
      if (!second.dueDate) return -1;
      return first.dueDate.localeCompare(second.dueDate);
    });
  }, [tasks, filter, search, sortBy]);

  if (!user) {
    return <AuthForm onLoginSuccess={(loggedUser) => setUser(loggedUser)} />;
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
      <header className="app-header">
        <a className="brand" href="#main-content">Tarefas</a>
        <div className="account-actions">
          <span className="account-email">{user.email}</span>
          <button className="button button-secondary" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex="-1">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Seu espaço de produtividade</p>
            <h1 id="page-title">Tarefas</h1>
            <p className="page-description">
              Organize suas atividades e acompanhe o que precisa ser feito.
            </p>
          </div>
          <TaskForm onTaskCreated={handleCreateTask} />
        </section>

        <section className="summary-section" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="section-heading">Visão geral</h2>
          <ul className="summary-grid">
            <li className="summary-card summary-total">
              <span>Total de tarefas</span>
              <strong>{stats.total}</strong>
            </li>
            <li className="summary-card summary-pending">
              <span>Pendentes</span>
              <strong>{stats.pendente}</strong>
            </li>
            <li className="summary-card summary-progress">
              <span>Em andamento</span>
              <strong>{stats.emAndamento}</strong>
            </li>
            <li className="summary-card summary-complete">
              <span>Concluídas</span>
              <strong>{stats.concluida}</strong>
            </li>
          </ul>
        </section>

        <section className="tasks-section" aria-labelledby="tasks-heading">
          <div className="tasks-heading-row">
            <div>
              <h2 id="tasks-heading" className="section-heading">Sua lista</h2>
              <p className="section-description">
                {filteredTasks.length} {filteredTasks.length === 1 ? "tarefa" : "tarefas"}
              </p>
            </div>
          </div>

          <div className="task-toolbar">
            <div className="search-field">
              <label htmlFor="task-search">Buscar tarefas</label>
              <input
                id="task-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por título ou descrição"
              />
            </div>
            <div className="filter-field">
              <span id="filter-label">Filtrar por status</span>
              <div className="filter-buttons" role="group" aria-labelledby="filter-label">
                {["Todas", "Pendente", "Em andamento", "Concluída"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`filter-button${filter === status ? " is-active" : ""}`}
                    aria-pressed={filter === status}
                    onClick={() => setFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            <div className="sort-field">
              <label htmlFor="task-sort">Ordenar por</label>
              <select
                id="task-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="dueDate">Prazo mais próximo</option>
                <option value="title">Título (A–Z)</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="feedback-message" role="status">Carregando tarefas…</p>
          ) : fetchError ? (
            <div className="empty-state" role="alert">
              <p>{fetchError}</p>
              <button className="button button-secondary" onClick={fetchTasks}>
                Tentar novamente
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <h3>Nenhuma tarefa por aqui</h3>
              <p>Crie sua primeira tarefa para começar a organizar seu dia.</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state" role="status">
              <h3>Nenhum resultado encontrado</h3>
              <p>Experimente mudar a busca ou o filtro selecionado.</p>
            </div>
          ) : (
            <ul className="task-list" aria-label="Tarefas">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onTaskUpdated={handleUpdateTask}
                  onTaskDeleted={handleDeleteTask}
                />
              ))}
            </ul>
          )}
        </section>
        <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </main>
    </div>
  );
}
