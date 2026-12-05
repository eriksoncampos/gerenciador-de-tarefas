import React, { useState } from "react";
import api from "../services/api";

const TaskCard = React.memo(({ task, onTaskUpdated, onTaskDeleted }) => {
  const [actionError, setActionError] = useState("");

  const toggleStatus = async () => {
    let nextStatus = "Em andamento";
    if (task.status === "Em andamento") {
      nextStatus = "Concluída";
    } else if (task.status === "Concluída") {
      nextStatus = "Pendente";
    }

    try {
      const response = await api.put(`/tasks/${task.id}`, {
        ...task,
        status: nextStatus,
      });
      onTaskUpdated(response.data);
    } catch (error) {
      console.error("Erro ao atualizar o status da tarefa:", error);
      setActionError("Não foi possível atualizar o status. Tente novamente.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Tem certeza que deseja excluir a tarefa "${task.title}"?`)) {
      return;
    }
    try {
      await api.delete(`/tasks/${task.id}`);
      onTaskDeleted(task.id);
    } catch (error) {
      console.error("Erro ao deletar a tarefa:", error);
      setActionError("Não foi possível excluir a tarefa. Tente novamente.");
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Concluída": return "task-status-complete";
      case "Em andamento": return "task-status-progress";
      default: return "task-status-pending";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Sem data";
    const [year, month, day] = dateString.split("-");
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  return (
    <li className="task-card">
      <div className="task-card-content">
        <div className="task-card-heading">
          <h3>{task.title}</h3>
          <span className={`task-status ${getStatusClass(task.status)}`}>
            {task.status}
          </span>
        </div>
        <p className="task-description">
          {task.description || "Sem descrição informada."}
        </p>
        <p className="task-due-date">
          <span aria-hidden="true">◷ </span>
          Prazo: <strong>{formatDate(task.dueDate)}</strong>
        </p>
        {actionError && <p className="task-action-error" role="alert">{actionError}</p>}
        <div className="task-actions">
          <button
            type="button"
            onClick={toggleStatus}
            className="button button-secondary"
            aria-label={`Alternar status da tarefa ${task.title}`}
          >
            Alternar status
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="button button-danger"
            aria-label={`Excluir tarefa ${task.title}`}
          >
            Excluir
          </button>
        </div>
      </div>
    </li>
  );
});

export default TaskCard;
