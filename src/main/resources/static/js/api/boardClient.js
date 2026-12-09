/**
 * Asynchronous client operations for the TCubed task board.
 */

const ICON_SQUARE_PEN = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/></svg>';
const ICON_FOLDER_INPUT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"/><path d="M2 13h10"/><path d="m9 16 3-3-3-3"/></svg>';
const ICON_USER = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

/**
 * Creates and displays a toast notification in the fixed bottom-right container.
 * Automatically removes the toast after 3000ms.
 *
 * @param {string} message notification text
 * @param {'success'|'error'|'info'} type notification style variant
 */
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} show toast-visible`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-hide');
        toast.classList.remove('show', 'toast-visible');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

/**
 * Sends a POST request to create a new task in the database and dynamically
 * appends the new task card to the appropriate board column.
 *
 * @param {Object} taskData object containing { title, body, assignee, bucketId }
 * @returns {Promise<Object>} the created Task object returned from the server
 */
function createTask(taskData) {
    return fetch('/api/tasks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
    })
    .then(async response => {
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || 'Failed to create task.');
        }
        return response.json();
    });
}

/**
 * Renders a newly created task object into its corresponding column container on the DOM,
 * including data attributes and the edit button.
 *
 * @param {Object} task the created Task returned by the backend
 */
function appendTaskToBoard(task) {
    const targetBucket = document.querySelector(`.container[data-bucket-id="${task.bucketId}"]`);
    if (!targetBucket) return;

    const taskDiv = document.createElement('div');
    taskDiv.className = 'task';
    taskDiv.setAttribute('draggable', 'true');
    taskDiv.id = task.taskId;
    taskDiv.setAttribute('ondragstart', 'drag(event)');

    taskDiv.setAttribute('data-task-id', task.taskId);
    taskDiv.setAttribute('data-task-title', task.title || '');
    taskDiv.setAttribute('data-task-body', task.body || '');
    taskDiv.setAttribute('data-task-assignee', task.assignee || '');
    taskDiv.setAttribute('data-bucket-id', task.bucketId || 1);
    if (task.projectName) {
        taskDiv.setAttribute('data-project-name', task.projectName);
        taskDiv.dataset.projectName = task.projectName;
    }

    taskDiv.dataset.taskId = task.taskId;
    taskDiv.dataset.taskTitle = task.title || '';
    taskDiv.dataset.taskBody = task.body || '';
    taskDiv.dataset.taskAssignee = task.assignee || '';
    taskDiv.dataset.bucketId = task.bucketId || 1;

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-edit-task';
    editBtn.innerHTML = ICON_SQUARE_PEN;
    editBtn.title = 'Edit Task';
    editBtn.setAttribute('draggable', 'false');
    editBtn.onclick = function(e) {
        if (e) e.stopPropagation();
        openEditTaskModal(this.closest('.task'));
    };
    taskDiv.appendChild(editBtn);

    const titleStrong = document.createElement('strong');
    titleStrong.textContent = task.taskId;

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;

    taskDiv.appendChild(titleStrong);
    taskDiv.appendChild(document.createTextNode(': '));
    taskDiv.appendChild(titleSpan);

    if (task.body) {
        const bodyP = document.createElement('p');
        bodyP.className = 'task-body';
        bodyP.textContent = task.body;
        taskDiv.appendChild(bodyP);
    }

    const br = document.createElement('br');
    taskDiv.appendChild(br);

    const assigneeSmall = document.createElement('small');
    assigneeSmall.className = 'task-assignee';
    assigneeSmall.textContent = task.assignee || 'Unassigned';
    taskDiv.appendChild(assigneeSmall);

    targetBucket.appendChild(taskDiv);
}

/**
 * Handles submission of the Create Task form on the dashboard.
 *
 * @param {Event} event form submit event
 */
function handleCreateTaskSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const titleInput = document.getElementById('taskTitle');
    const bodyInput = document.getElementById('taskBody');
    const assigneeInput = document.getElementById('taskAssignee');
    const bucketInput = document.getElementById('taskBucketId');

    const payload = {
        title: titleInput ? titleInput.value.trim() : '',
        body: bodyInput ? bodyInput.value.trim() : '',
        assignee: assigneeInput.value || null,
        bucketId: bucketInput ? (parseInt(bucketInput.value, 10) || 1) : 1
    };

    if (!payload.title) return;

    createTask(payload)
        .then(createdTask => {
            appendTaskToBoard(createdTask);
            form.reset();
            showToast('Task created successfully!', 'success');
        })
        .catch(error => {
            console.error('Error creating task:', error);
            showToast(error.message || 'Could not create task', 'error');
        });
}

/**
 * Persists a task drag-and-drop movement by calling the REST API.
 * Updates the task's bucket and vertical position.
 *
 * @param {number|string} taskId        the ID of the task being moved
 * @param {number}        newBucketId   the target destination bucket ID
 * @param {number}        newPosition   the vertical position index in the destination bucket
 * @param {boolean}       suppressToast whether to omit toast notifications
 * @returns {Promise<void>}
 */
function persistTaskMove(taskId, newBucketId, newPosition, suppressToast = false) {
    return fetch(`/api/tasks/${taskId}/move?newBucketId=${newBucketId}&newPosition=${newPosition}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            console.error("Failed to persist task movement in the database.");
            showToast('Failed to move task', 'error');
        } else if (!suppressToast) {
            if (parseInt(newBucketId, 10) === 4) {
                showToast('Task moved to Trash (kept for 7 days)', 'info');
            } else if (parseInt(newBucketId, 10) >= 5) {
                showToast('Task moved to Archive folder', 'info');
            } else {
                showToast('Task moved', 'success');
            }
        }
    })
    .catch(error => {
        console.error("Error moving task:", error);
        showToast('Failed to move task', 'error');
    });
}

/** Reference to the currently edited task DOM element */
let currentEditingTaskElement = null;

/**
 * Opens the task edit modal and populates form fields from the task element attributes.
 *
 * @param {HTMLElement} taskElement the .task DOM element being edited
 */
async function openEditTaskModal(taskElement) {
    if (!taskElement) return;
    currentEditingTaskElement = taskElement;

    const taskId = taskElement.getAttribute('data-task-id') || taskElement.id;
    let taskTitle = taskElement.getAttribute('data-task-title');
    if (taskTitle === null || taskTitle === undefined) {
        const titleSpan = taskElement.querySelector('.task-title');
        taskTitle = titleSpan ? titleSpan.textContent.trim() : '';
    }

    let taskBody = taskElement.getAttribute('data-task-body');
    if (taskBody === null || taskBody === undefined) {
        const bodyP = taskElement.querySelector('.task-body');
        taskBody = bodyP ? bodyP.textContent.trim() : '';
    }

    let currentAssignee = taskElement.getAttribute('data-task-assignee') || '';
    if (currentAssignee === 'Unassigned') {
        currentAssignee = '';
    }
    const projectName = taskElement.getAttribute('data-project-name') || '';

    let bucketId = taskElement.getAttribute('data-bucket-id');
    if (!bucketId) {
        const container = taskElement.closest('.container');
        if (container) {
            bucketId = container.getAttribute('data-bucket-id');
        }
    }

    const idInput = document.getElementById('editTaskId');
    const titleInput = document.getElementById('editTaskTitle');
    const bodyInput = document.getElementById('editTaskBody');
    const assigneeSelect = document.getElementById('editTaskAssignee');
    const bucketInput = document.getElementById('editTaskBucketId');

    if (idInput) idInput.value = taskId;
    if (titleInput) titleInput.value = taskTitle;
    if (bodyInput) bodyInput.value = taskBody;
    if (bucketInput) bucketInput.value = bucketId || '1';

    if (assigneeSelect) {
        // If on /my-tasks and a different project was previously loaded, reset options to default
        const isMyTasks = !document.getElementById('taskAssignee');
        if (isMyTasks && assigneeSelect.dataset.loadedProject && assigneeSelect.dataset.loadedProject !== projectName) {
            assigneeSelect.innerHTML = '<option value="">Unassigned</option>';
            delete assigneeSelect.dataset.loadedProject;
        }

        // If #editTaskAssignee only has the default "Unassigned" option (such as on /my-tasks) and projectName is present
        const hasOnlyDefault = assigneeSelect.options.length <= 1;
        if (hasOnlyDefault && projectName) {
            try {
                const response = await fetch(`/api/projects/members/by-name?projectName=${encodeURIComponent(projectName)}`);
                if (response.ok) {
                    const members = await response.json();
                    assigneeSelect.innerHTML = '<option value="">Unassigned</option>';
                    if (Array.isArray(members)) {
                        members.forEach(member => {
                            const opt = document.createElement('option');
                            opt.value = member.userId;
                            opt.textContent = `${member.firstName} ${member.lastName} (${member.userId})`;
                            assigneeSelect.appendChild(opt);
                        });
                    }
                    assigneeSelect.dataset.loadedProject = projectName;
                }
            } catch (err) {
                console.error('Error fetching project members:', err);
            }
        }

        // If currentAssignee is non-empty and not in the dropdown options (edge case), append a temporary fallback <option>
        if (currentAssignee) {
            let found = false;
            for (let i = 0; i < assigneeSelect.options.length; i++) {
                if (assigneeSelect.options[i].value === currentAssignee) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                const fallbackOpt = document.createElement('option');
                fallbackOpt.value = currentAssignee;
                fallbackOpt.textContent = currentAssignee;
                assigneeSelect.appendChild(fallbackOpt);
            }
            assigneeSelect.value = currentAssignee;
        } else {
            assigneeSelect.value = '';
        }
    }

    const modal = document.getElementById('taskEditModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

/**
 * Closes the task edit modal and resets its form.
 */
function closeEditTaskModal() {
    const modal = document.getElementById('taskEditModal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentEditingTaskElement = null;
    const form = document.getElementById('editTaskForm');
    if (form) {
        form.reset();
    }
    // On /my-tasks (where taskAssignee create input does not exist), reset #editTaskAssignee back to default
    if (!document.getElementById('taskAssignee')) {
        const assigneeSelect = document.getElementById('editTaskAssignee');
        if (assigneeSelect) {
            assigneeSelect.innerHTML = '<option value="">Unassigned</option>';
            delete assigneeSelect.dataset.loadedProject;
        }
    }
}

/**
 * Handles submission of the Edit Task modal form.
 *
 * @param {Event} event form submit event
 */
async function handleEditTaskSubmit(event) {
    event.preventDefault();
    const taskId = document.getElementById('editTaskId').value;
    const title = document.getElementById('editTaskTitle').value.trim();
    const body = document.getElementById('editTaskBody').value.trim();
    const assigneeSelect = document.getElementById('editTaskAssignee');
    const rawAssignee = assigneeSelect ? assigneeSelect.value.trim() : '';
    const assignee = (rawAssignee === '' || rawAssignee === 'Unassigned') ? null : rawAssignee;
    const bucketId = parseInt(document.getElementById('editTaskBucketId').value, 10) || 1;

    if (!taskId || !title) return;

    const payload = {
        title: title,
        body: body,
        assignee: assignee,
        bucketId: bucketId
    };

    try {
        const updatedTask = await updateTask(taskId, payload);

        const taskElement = currentEditingTaskElement ||
                            document.getElementById(taskId) ||
                            document.querySelector(`[data-task-id="${taskId}"]`);

        if (taskElement) {
            taskElement.setAttribute('data-task-id', updatedTask.taskId);
            taskElement.setAttribute('data-task-title', updatedTask.title || '');
            taskElement.setAttribute('data-task-body', updatedTask.body || '');
            taskElement.setAttribute('data-task-assignee', updatedTask.assignee || '');
            taskElement.setAttribute('data-bucket-id', updatedTask.bucketId);
            if (updatedTask.projectName) {
                taskElement.setAttribute('data-project-name', updatedTask.projectName);
                taskElement.dataset.projectName = updatedTask.projectName;
            }

            taskElement.dataset.taskId = updatedTask.taskId;
            taskElement.dataset.taskTitle = updatedTask.title || '';
            taskElement.dataset.taskBody = updatedTask.body || '';
            taskElement.dataset.taskAssignee = updatedTask.assignee || '';
            taskElement.dataset.bucketId = updatedTask.bucketId;

            const titleSpan = taskElement.querySelector('.task-title');
            if (titleSpan) {
                titleSpan.textContent = updatedTask.title;
            }

            let bodyP = taskElement.querySelector('.task-body');
            if (updatedTask.body) {
                if (!bodyP) {
                    bodyP = document.createElement('p');
                    bodyP.className = 'task-body';
                    const assigneeSmall = taskElement.querySelector('.task-assignee') || taskElement.querySelector('small');
                    if (assigneeSmall) {
                        taskElement.insertBefore(bodyP, assigneeSmall);
                    } else {
                        taskElement.appendChild(bodyP);
                    }
                }
                bodyP.textContent = updatedTask.body;
                bodyP.style.display = '';
            } else if (bodyP) {
                bodyP.remove();
            }

            const assigneeSmall = taskElement.querySelector('.task-assignee') || taskElement.querySelector('small');
            if (assigneeSmall) {
                assigneeSmall.textContent = updatedTask.assignee || 'Unassigned';
            }

            const targetBucketId = parseInt(updatedTask.bucketId, 10);
            let feedbackToast = 'Task updated successfully!';
            let toastType = 'success';

            if (targetBucketId >= 4) {
                taskElement.remove();
                if (targetBucketId === 4) {
                    const badge = document.getElementById('trashCountBadge');
                    if (badge) {
                        const count = parseInt(badge.textContent, 10) || 0;
                        badge.textContent = count + 1;
                    }
                    feedbackToast = 'Task moved to Trash (kept for 7 days)';
                    toastType = 'info';
                } else {
                    feedbackToast = 'Task moved to Archive folder';
                    toastType = 'info';
                }
            } else if (targetBucketId >= 1 && targetBucketId <= 3) {
                const targetBucket = document.querySelector(`.container[data-bucket-id="${targetBucketId}"]`);
                if (targetBucket && taskElement.parentNode !== targetBucket) {
                    targetBucket.appendChild(taskElement);
                }
            }

            closeEditTaskModal();
            showToast(feedbackToast, toastType);
        } else {
            closeEditTaskModal();
            showToast('Task updated successfully!', 'success');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        showToast(error.message || 'Failed to update task', 'error');
    }
}

/**
 * Handles deletion of the task currently open in the edit modal.
 */
async function handleDeleteTaskClick() {
    const taskId = document.getElementById('editTaskId').value;
    if (!taskId) return;

    try {
        await deleteTask(taskId);
        const taskElement = currentEditingTaskElement ||
                            document.getElementById(taskId) ||
                            document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.remove();
        }
        closeEditTaskModal();
        showToast('Task deleted permanently.', 'info');
    } catch (error) {
        console.error('Error deleting task:', error);
        showToast(error.message || 'Failed to delete task', 'error');
    }
}

/**
 * Helper to retrieve active project name from the DOM.
 */
function getCurrentProjectName() {
    const input = document.getElementById('currentProjectName');
    if (input && input.value) return input.value.trim();
    const h2 = document.querySelector('.board-header-row h2');
    if (h2) {
        return h2.textContent.replace(' Board', '').trim();
    }
    return 'Capstone';
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/**
 * Dynamically appends a new archive folder option to #editTaskBucketId if not present.
 */
function addArchiveFolderOption(position, name) {
    const select = document.getElementById('editTaskBucketId');
    if (!select) return;
    const posStr = String(position);
    for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === posStr) {
            return;
        }
    }
    const option = document.createElement('option');
    option.value = posStr;
    option.textContent = `Archive: ${name}`;
    select.appendChild(option);
}

// ----------------- Trash Modal Logic -----------------

let currentTrashedTasks = [];

/**
 * Opens the Trash modal and loads trashed tasks.
 */
function openTrashModal() {
    const modal = document.getElementById('trashModal');
    if (modal) {
        modal.style.display = 'flex';
        loadTrashTasks();
    }
}

/**
 * Closes the Trash modal.
 */
function closeTrashModal() {
    const modal = document.getElementById('trashModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Fetches trashed tasks from the backend and renders them.
 */
async function loadTrashTasks() {
    const listContainer = document.getElementById('trashList');
    if (!listContainer) return;
    listContainer.innerHTML = '<p class="modal-loading-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 12px;">Loading trashed tasks...</p>';

    const projectName = getCurrentProjectName();
    try {
        const response = await fetch(`/api/workspace/trash?projectName=${encodeURIComponent(projectName)}`);
        if (!response.ok) {
            throw new Error('Failed to load trashed tasks.');
        }
        currentTrashedTasks = await response.json();
        renderTrashList(currentTrashedTasks);

        const badge = document.getElementById('trashCountBadge');
        if (badge) {
            badge.textContent = currentTrashedTasks.length;
        }
    } catch (err) {
        console.error('Error loading trash tasks:', err);
        listContainer.innerHTML = '<p class="modal-error-note" style="color: #ef4444; font-size: 0.9rem; text-align: center; padding: 12px;">Could not load trash tasks.</p>';
    }
}

/**
 * Renders the trashed tasks list.
 */
function renderTrashList(tasks) {
    const listContainer = document.getElementById('trashList');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (!tasks || tasks.length === 0) {
        listContainer.innerHTML = '<p class="empty-list-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 16px;">Trash is empty.</p>';
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement('div');
        item.className = 'trash-item';
        item.id = `trash-item-${task.taskId}`;

        const details = document.createElement('div');
        details.className = 'trash-item-details';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'trash-item-title';
        titleDiv.innerHTML = `<strong>#${task.taskId}</strong> ${escapeHtml(task.title)}`;

        const metaDiv = document.createElement('div');
        metaDiv.className = 'trash-item-meta';

        const assigneeSpan = document.createElement('span');
        assigneeSpan.className = 'trash-item-assignee';
        assigneeSpan.innerHTML = `${ICON_USER} <span>${escapeHtml(task.assignee || 'Unassigned')}</span>`;

        const retentionBadge = document.createElement('span');
        retentionBadge.className = 'retention-badge';
        const days = task.daysRemaining != null ? task.daysRemaining : 7;
        retentionBadge.textContent = `Expires in ${days} day(s)`;

        metaDiv.appendChild(assigneeSpan);
        metaDiv.appendChild(retentionBadge);
        details.appendChild(titleDiv);
        details.appendChild(metaDiv);

        const actions = document.createElement('div');
        actions.className = 'trash-item-actions';

        const restoreBtn = document.createElement('button');
        restoreBtn.type = 'button';
        restoreBtn.className = 'btn-restore';
        restoreBtn.textContent = 'Restore';
        restoreBtn.onclick = () => restoreTrashTask(task.taskId);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-delete-forever';
        deleteBtn.textContent = 'Delete Forever';
        deleteBtn.onclick = () => deleteForeverTrashTask(task.taskId);

        actions.appendChild(restoreBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(details);
        item.appendChild(actions);
        listContainer.appendChild(item);
    });
}

/**
 * Restores a trashed task back to the To-Do column (Bucket 1).
 */
async function restoreTrashTask(taskId) {
    const task = (currentTrashedTasks || []).find(t => t.taskId === taskId);
    try {
        await persistTaskMove(taskId, 1, 0, true);
        const item = document.getElementById(`trash-item-${taskId}`);
        if (item) item.remove();

        const badge = document.getElementById('trashCountBadge');
        if (badge) {
            const count = Math.max(0, (parseInt(badge.textContent, 10) || 1) - 1);
            badge.textContent = count;
        }

        if (task) {
            task.bucketId = 1;
            appendTaskToBoard(task);
        }

        showToast('Task restored to To-Do', 'success');

        const remaining = document.querySelectorAll('#trashList .trash-item');
        if (remaining.length === 0) {
            const listContainer = document.getElementById('trashList');
            if (listContainer) {
                listContainer.innerHTML = '<p class="empty-list-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 16px;">Trash is empty.</p>';
            }
        }
    } catch (err) {
        console.error('Error restoring task:', err);
        showToast('Failed to restore task', 'error');
    }
}

/**
 * Permanently deletes a trashed task from the database.
 */
async function deleteForeverTrashTask(taskId) {
    try {
        await deleteTask(taskId);
        const item = document.getElementById(`trash-item-${taskId}`);
        if (item) item.remove();

        const badge = document.getElementById('trashCountBadge');
        if (badge) {
            const count = Math.max(0, (parseInt(badge.textContent, 10) || 1) - 1);
            badge.textContent = count;
        }

        showToast('Task permanently deleted.', 'info');

        const remaining = document.querySelectorAll('#trashList .trash-item');
        if (remaining.length === 0) {
            const listContainer = document.getElementById('trashList');
            if (listContainer) {
                listContainer.innerHTML = '<p class="empty-list-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 16px;">Trash is empty.</p>';
            }
        }
    } catch (err) {
        console.error('Error deleting task permanently:', err);
        showToast('Failed to delete task', 'error');
    }
}

// ----------------- Archive Folders Modal Logic -----------------

let currentArchiveFolders = [];

/**
 * Opens the Archive Folders modal and loads folder contents.
 */
function openArchiveModal() {
    const modal = document.getElementById('archiveModal');
    if (modal) {
        modal.style.display = 'flex';
        loadArchiveFolders();
    }
}

/**
 * Closes the Archive Folders modal.
 */
function closeArchiveModal() {
    const modal = document.getElementById('archiveModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Fetches archive folders from the backend and renders them.
 */
async function loadArchiveFolders() {
    const listContainer = document.getElementById('archiveList');
    if (!listContainer) return;
    listContainer.innerHTML = '<p class="modal-loading-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 12px;">Loading archive folders...</p>';

    const projectName = getCurrentProjectName();
    try {
        const response = await fetch(`/api/workspace/archives?projectName=${encodeURIComponent(projectName)}`);
        if (!response.ok) {
            throw new Error('Failed to load archive folders.');
        }
        currentArchiveFolders = await response.json();
        renderArchiveFolders(currentArchiveFolders);

        // Synchronize dropdown options in #editTaskBucketId
        currentArchiveFolders.forEach(folder => {
            addArchiveFolderOption(folder.position, folder.name);
        });
    } catch (err) {
        console.error('Error loading archive folders:', err);
        listContainer.innerHTML = '<p class="modal-error-note" style="color: #ef4444; font-size: 0.9rem; text-align: center; padding: 12px;">Could not load archive folders.</p>';
    }
}

/**
 * Renders the archive folders with their tasks.
 */
function renderArchiveFolders(folders) {
    const listContainer = document.getElementById('archiveList');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    if (!folders || folders.length === 0) {
        listContainer.innerHTML = '<p class="empty-list-note" style="color: #64748b; font-size: 0.9rem; text-align: center; padding: 16px;">No archive folders found. Create one above!</p>';
        return;
    }

    folders.forEach(folder => {
        const folderCard = document.createElement('div');
        folderCard.className = 'archive-folder-card';
        folderCard.id = `archive-folder-${folder.bucketId}`;

        const header = document.createElement('div');
        header.className = 'archive-folder-header';

        const titleSpan = document.createElement('div');
        titleSpan.className = 'archive-folder-title';
        titleSpan.innerHTML = `${ICON_FOLDER_INPUT} <strong>${escapeHtml(folder.name)}</strong> <span style="font-size: 0.82rem; font-weight: normal; color: var(--text-muted);">(${folder.tasks.length} task${folder.tasks.length === 1 ? '' : 's'})</span>`;

        header.appendChild(titleSpan);

        if (folder.tasks.length === 0) {
            const delFolderBtn = document.createElement('button');
            delFolderBtn.type = 'button';
            delFolderBtn.className = 'btn-danger';
            delFolderBtn.style.padding = '4px 10px';
            delFolderBtn.style.fontSize = '0.8rem';
            delFolderBtn.textContent = 'Delete Folder';
            delFolderBtn.onclick = () => handleDeleteArchiveFolder(folder.bucketId, folder.name);
            header.appendChild(delFolderBtn);
        }

        folderCard.appendChild(header);

        if (folder.tasks.length > 0) {
            const taskList = document.createElement('div');
            taskList.className = 'archive-task-list';

            folder.tasks.forEach(task => {
                const taskItem = document.createElement('div');
                taskItem.className = 'archive-task-item';
                taskItem.id = `archive-task-${task.taskId}`;

                const taskInfo = document.createElement('div');
                taskInfo.className = 'archive-task-info';
                taskInfo.innerHTML = `<strong>#${task.taskId}</strong> ${escapeHtml(task.title)} <small style="color: #64748b;">(${escapeHtml(task.assignee || 'Unassigned')})</small>`;

                const actions = document.createElement('div');
                actions.className = 'archive-task-actions';

                const restoreBtn = document.createElement('button');
                restoreBtn.type = 'button';
                restoreBtn.className = 'btn-restore';
                restoreBtn.textContent = 'Restore to Board';
                restoreBtn.onclick = () => restoreArchiveTask(task.taskId, folder.bucketId);

                const deleteBtn = document.createElement('button');
                deleteBtn.type = 'button';
                deleteBtn.className = 'btn-delete-forever';
                deleteBtn.textContent = 'Delete';
                deleteBtn.onclick = () => deleteArchiveTask(task.taskId, folder.bucketId);

                actions.appendChild(restoreBtn);
                actions.appendChild(deleteBtn);

                taskItem.appendChild(taskInfo);
                taskItem.appendChild(actions);
                taskList.appendChild(taskItem);
            });

            folderCard.appendChild(taskList);
        } else {
            const emptyNote = document.createElement('p');
            emptyNote.style.margin = '8px 0 0 0';
            emptyNote.style.fontSize = '0.85rem';
            emptyNote.style.color = '#94a3b8';
            emptyNote.textContent = 'Folder is empty.';
            folderCard.appendChild(emptyNote);
        }

        listContainer.appendChild(folderCard);
    });
}

/**
 * Handles creation of a new archive folder from the inline form.
 */
async function handleCreateArchiveFolder(event) {
    event.preventDefault();
    const input = document.getElementById('newArchiveFolderName');
    const folderName = input.value.trim();
    if (!folderName) return;

    const projectName = getCurrentProjectName();
    try {
        const response = await fetch('/api/workspace/archives', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                projectName: projectName,
                name: folderName
            })
        });

        if (!response.ok) {
            const msg = await response.text();
            throw new Error(msg || 'Failed to create archive folder.');
        }

        const created = await response.json();
        addArchiveFolderOption(created.position, created.name);
        input.value = '';
        showToast('Archive folder created successfully!', 'success');
        loadArchiveFolders();
    } catch (err) {
        console.error('Error creating archive folder:', err);
        showToast(err.message || 'Failed to create archive folder', 'error');
    }
}

/**
 * Deletes an empty archive folder.
 */
async function handleDeleteArchiveFolder(bucketId, folderName) {
    if (!confirm(`Are you sure you want to delete folder "${folderName}"?`)) {
        return;
    }

    const projectName = getCurrentProjectName();
    try {
        const response = await fetch(`/api/workspace/archives/${bucketId}?projectName=${encodeURIComponent(projectName)}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const msg = await response.text();
            throw new Error(msg || 'Failed to delete archive folder.');
        }

        showToast('Archive folder deleted.', 'info');
        loadArchiveFolders();
    } catch (err) {
        console.error('Error deleting archive folder:', err);
        showToast(err.message || 'Failed to delete archive folder', 'error');
    }
}

/**
 * Restores an archived task back to the To-Do column (Bucket 1).
 */
async function restoreArchiveTask(taskId, folderBucketId) {
    let taskToRestore = null;
    for (const folder of currentArchiveFolders) {
        const found = folder.tasks.find(t => t.taskId === taskId);
        if (found) {
            taskToRestore = found;
            break;
        }
    }

    try {
        await persistTaskMove(taskId, 1, 0, true);
        if (taskToRestore) {
            taskToRestore.bucketId = 1;
            appendTaskToBoard(taskToRestore);
        }
        showToast('Task restored to To-Do', 'success');
        loadArchiveFolders();
    } catch (err) {
        console.error('Error restoring archived task:', err);
        showToast('Failed to restore task', 'error');
    }
}

/**
 * Deletes an archived task permanently.
 */
async function deleteArchiveTask(taskId, folderBucketId) {
    try {
        await deleteTask(taskId);
        showToast('Task deleted permanently.', 'info');
        loadArchiveFolders();
    } catch (err) {
        console.error('Error deleting archived task:', err);
        showToast('Failed to delete task', 'error');
    }
}

// ----------------- Archive Picker Modal Logic (Drag-and-Drop) -----------------

/**
 * Opens the lightweight picker modal when dragging and dropping onto the Archive dropzone.
 */
async function openArchivePickerModal(taskId) {
    const modal = document.getElementById('archivePickerModal');
    if (!modal) return;

    document.getElementById('pickerTaskId').value = taskId;
    const newNameInput = document.getElementById('pickerNewFolderName');
    if (newNameInput) newNameInput.value = '';

    const select = document.getElementById('pickerFolderSelect');
    if (select) {
        select.innerHTML = '<option value="" disabled selected>Loading folders...</option>';
    }

    modal.style.display = 'flex';

    const projectName = getCurrentProjectName();
    try {
        const response = await fetch(`/api/workspace/archives?projectName=${encodeURIComponent(projectName)}`);
        if (response.ok) {
            currentArchiveFolders = await response.json();
            if (select) {
                select.innerHTML = '';
                if (currentArchiveFolders.length === 0) {
                    select.innerHTML = '<option value="" disabled selected>No existing archive folders</option>';
                } else {
                    currentArchiveFolders.forEach(folder => {
                        const opt = document.createElement('option');
                        opt.value = folder.position;
                        opt.setAttribute('data-name', folder.name);
                        opt.textContent = `${folder.name} (${folder.tasks.length} tasks)`;
                        select.appendChild(opt);
                    });
                }
            }
        }
    } catch (err) {
        console.error('Error loading folders for picker:', err);
    }
}

/**
 * Closes the Archive Picker modal.
 */
function closeArchivePickerModal() {
    const modal = document.getElementById('archivePickerModal');
    if (modal) {
        modal.style.display = 'none';
    }
    const taskIdInput = document.getElementById('pickerTaskId');
    if (taskIdInput) taskIdInput.value = '';
}

/**
 * Confirms archiving the task into an existing or newly created folder.
 */
async function confirmArchivePicker() {
    const taskId = document.getElementById('pickerTaskId').value;
    const newNameInput = document.getElementById('pickerNewFolderName');
    const newName = newNameInput ? newNameInput.value.trim() : '';
    const projectName = getCurrentProjectName();

    if (!taskId) {
        closeArchivePickerModal();
        return;
    }

    try {
        let targetPosition;
        let folderName;

        if (newName) {
            // Create new folder and archive
            const createResp = await fetch('/api/workspace/archives', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    projectName: projectName,
                    name: newName
                })
            });

            if (!createResp.ok) {
                const msg = await createResp.text();
                throw new Error(msg || 'Failed to create archive folder.');
            }

            const createdFolder = await createResp.json();
            targetPosition = createdFolder.position;
            folderName = createdFolder.name;
            addArchiveFolderOption(createdFolder.position, createdFolder.name);
        } else {
            const select = document.getElementById('pickerFolderSelect');
            if (!select || !select.value) {
                showToast('Please select a folder or enter a new folder name', 'error');
                return;
            }
            targetPosition = parseInt(select.value, 10);
            const opt = select.options[select.selectedIndex];
            folderName = opt.getAttribute('data-name') || opt.text;
        }

        await persistTaskMove(taskId, targetPosition, 0, true);

        // Remove card from active board
        const taskElement = document.getElementById(taskId) ||
                            document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.remove();
        }

        closeArchivePickerModal();
        showToast(`Task moved to Archive: ${folderName}`, 'info');
    } catch (err) {
        console.error('Error archiving task:', err);
        showToast(err.message || 'Failed to archive task', 'error');
    }
}

// Global window registrations & modal backdrop click handlers
if (typeof window !== 'undefined') {
    window.addEventListener('click', (event) => {
        const editModal = document.getElementById('taskEditModal');
        if (event.target === editModal) {
            closeEditTaskModal();
        }
        const trashModal = document.getElementById('trashModal');
        if (event.target === trashModal) {
            closeTrashModal();
        }
        const archiveModal = document.getElementById('archiveModal');
        if (event.target === archiveModal) {
            closeArchiveModal();
        }
        const pickerModal = document.getElementById('archivePickerModal');
        if (event.target === pickerModal) {
            closeArchivePickerModal();
        }
    });

    window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const editModal = document.getElementById('taskEditModal');
            if (editModal && editModal.style.display !== 'none') {
                closeEditTaskModal();
            }
            const trashModal = document.getElementById('trashModal');
            if (trashModal && trashModal.style.display !== 'none') {
                closeTrashModal();
            }
            const archiveModal = document.getElementById('archiveModal');
            if (archiveModal && archiveModal.style.display !== 'none') {
                closeArchiveModal();
            }
            const pickerModal = document.getElementById('archivePickerModal');
            if (pickerModal && pickerModal.style.display !== 'none') {
                closeArchivePickerModal();
            }
        }
    });

    window.showToast = showToast;
    window.openEditTaskModal = openEditTaskModal;
    window.closeEditTaskModal = closeEditTaskModal;
    window.handleEditTaskSubmit = handleEditTaskSubmit;
    window.handleDeleteTaskClick = handleDeleteTaskClick;
    window.createTask = createTask;
    window.appendTaskToBoard = appendTaskToBoard;
    window.handleCreateTaskSubmit = handleCreateTaskSubmit;
    window.persistTaskMove = persistTaskMove;
    window.addArchiveFolderOption = addArchiveFolderOption;

    window.openTrashModal = openTrashModal;
    window.closeTrashModal = closeTrashModal;
    window.loadTrashTasks = loadTrashTasks;
    window.restoreTrashTask = restoreTrashTask;
    window.deleteForeverTrashTask = deleteForeverTrashTask;

    window.openArchiveModal = openArchiveModal;
    window.closeArchiveModal = closeArchiveModal;
    window.loadArchiveFolders = loadArchiveFolders;
    window.handleCreateArchiveFolder = handleCreateArchiveFolder;
    window.handleDeleteArchiveFolder = handleDeleteArchiveFolder;
    window.restoreArchiveTask = restoreArchiveTask;
    window.deleteArchiveTask = deleteArchiveTask;

    window.openArchivePickerModal = openArchivePickerModal;
    window.closeArchivePickerModal = closeArchivePickerModal;
    window.confirmArchivePicker = confirmArchivePicker;
}
