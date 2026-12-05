import React, { useEffect, useRef, useState } from "react";

export default function TaskForm({ onTaskCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Pendente");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const dialogRef = useRef(null);
  const openButtonRef = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      titleRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      openButtonRef.current?.focus();
    }
  }, [isOpen]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus("Pendente");
    setDueDate("");
    setTitleError("");
    setSubmitError("");
  };

  const closeDialog = () => {
    if (!isSubmitting) {
      setIsOpen(false);
      resetForm();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setTitleError("Informe um título para a tarefa.");
      titleRef.current?.focus();
      return;
    }

    try {
      setIsSubmitting(true);

      const newTask = {
        title: title.trim(),
        description: description.trim(),
        status,
        dueDate: dueDate || null,
      };

      await onTaskCreated(newTask);

      setIsOpen(false);
      resetForm();
    } catch (error) {
      console.error("Erro ao submeter formulário:", error);
      setSubmitError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Não foi possível criar a tarefa. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        className="button button-primary new-task-button"
        onClick={() => setIsOpen(true)}
      >
        <span aria-hidden="true">+</span> Nova tarefa
      </button>
      <dialog
        ref={dialogRef}
        className="task-dialog"
        aria-labelledby="task-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClose={() => setIsOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeDialog();
          }
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <div className="dialog-header">
          <div>
            <p className="eyebrow">Adicione aos seus planos</p>
            <h2 id="task-dialog-title">Nova tarefa</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar janela de nova tarefa"
            onClick={closeDialog}
            disabled={isSubmitting}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <form className="task-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="task-title">Título <span>(obrigatório)</span></label>
            <input
              ref={titleRef}
              type="text"
              id="task-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleError("");
              }}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? "task-title-error" : undefined}
              required
              disabled={isSubmitting}
              placeholder="Ex.: Preparar apresentação"
            />
            {titleError && (
              <p className="field-error" id="task-title-error" role="alert">
                {titleError}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="task-description">Descrição <span>(opcional)</span></label>
            <textarea
              id="task-description"
              rows="4"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isSubmitting}
              placeholder="Inclua detalhes que ajudem na execução"
            />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                disabled={isSubmitting}
              >
                <option value="Pendente">Pendente</option>
                <option value="Em andamento">Em andamento</option>
                <option value="Concluída">Concluída</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="task-due-date">Data limite <span>(opcional)</span></label>
              <input
                type="date"
                id="task-due-date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
          {submitError && <p className="form-error" role="alert">{submitError}</p>}
          <div className="dialog-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={closeDialog}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="button button-primary"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Criando…" : "Criar tarefa"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
