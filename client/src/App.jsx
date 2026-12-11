import { useEffect, useState } from 'react'
import { useAuth } from './auth/AuthContext'
import {
  fetchMedications,
  addMedication,
  updateMedication,
  deleteMedication as deleteMedicationFromApi,
  fetchIntakes,
  updateIntake,
} from './api'
import { socket } from './socket'
import './App.css'

const emptyForm = {
  name: '',
  dosage: '',
  frequency: '1 раз в день',
  time: '09:00',
  startDate: '',
  endDate: '',
  description: '',
}

function getLocalDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function App({ onLogout }) {
  const { user } = useAuth()

  const [medications, setMedications] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [lastSaved, setLastSaved] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notification, setNotification] = useState('')

  // Отметки о приёме лекарств за сегодняшний день
  const [todayIntakes, setTodayIntakes] = useState({})
  const [updatingIntakeId, setUpdatingIntakeId] = useState(null)

  useEffect(() => {
    function handleMedicationChanged(data) {
      setRefreshKey((previous) => previous + 1)

      const messages = {
        created: 'добавлено',
        updated: 'обновлено',
        deleted: 'удалено',
      }

      const action = messages[data?.action]
      const medicationName = data?.medication?.name

      if (action && medicationName) {
        setNotification(
          `Лекарство «${medicationName}» ${action}`
        )
      } else {
        setNotification('Список лекарств обновлён')
      }
    }

    function handleConnect() {
      console.log('Socket.IO: соединение установлено')
    }

    function handleDisconnect(reason) {
      console.log('Socket.IO: соединение закрыто:', reason)
    }

    function handleConnectError(error) {
      console.error('Socket.IO: ошибка подключения:', error.message)
    }

    socket.on('medication changed', handleMedicationChanged)
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)

    socket.connect()

    return () => {
      socket.off('medication changed', handleMedicationChanged)
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!notification) {
      return
    }

    const timeoutId = setTimeout(() => {
      setNotification('')
    }, 3000)

    return () => clearTimeout(timeoutId)
  }, [notification])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [search])

  // Загрузка лекарств и отметок о приёме
  useEffect(() => {
    let isMounted = true

    async function loadMedications() {
      setLoading(true)
      setError('')

      try {
        const today = getLocalDateString()

        const [medicationsResponse, intakesResponse] = await Promise.all([
          fetchMedications(debouncedSearch),
          fetchIntakes(today),
        ])

        if (isMounted) {
          setMedications(medicationsResponse.data)

          const intakeMap = {}

          intakesResponse.data.forEach((intake) => {
            intakeMap[intake.medicationId] = intake
          })

          setTodayIntakes(intakeMap)
        }
      } catch (error) {
        if (isMounted) {
          setError(
            error.response?.data?.message ||
              'Не удалось загрузить лекарства. Проверьте соединение с сервером.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadMedications()

    return () => {
      isMounted = false
    }
  }, [debouncedSearch, refreshKey])

  useEffect(() => {
    document.title = `Мои лекарства (${medications.length})`
  }, [medications.length])

  const filteredMedications = medications.filter((medication) => {
    if (filter === 'morning') {
      return medication.time < '12:00'
    }

    if (filter === 'evening') {
      return medication.time >= '12:00'
    }

    return true
  })

  const today = getLocalDateString()

  function showToast(message) {
    setNotification(message)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }))
  }

  // Установка или снятие отметки о приёме лекарства
  async function handleIntakeChange(medication) {
    if (updatingIntakeId === medication.id) {
      return
    }

    const currentIntake = todayIntakes[medication.id]
    const previousTaken = currentIntake?.taken || false
    const newTaken = !previousTaken

    setUpdatingIntakeId(medication.id)

    // Оптимистичное обновление интерфейса
    setTodayIntakes((previous) => ({
      ...previous,
      [medication.id]: {
        ...previous[medication.id],
        medicationId: medication.id,
        date: today,
        taken: newTaken,
      },
    }))

    try {
      const response = await updateIntake(
        medication.id,
        today,
        newTaken
      )

      // Получаем окончательный статус от сервера
      setTodayIntakes((previous) => ({
        ...previous,
        [medication.id]: response.data,
      }))

      setLastSaved(new Date().toLocaleTimeString())

      showToast(
        newTaken
          ? `Приём лекарства «${medication.name}» отмечен`
          : `Отметка о приёме «${medication.name}» снята`
      )
    } catch (error) {
      // Возвращаем прежнее состояние, если сервер не сохранил изменение
      setTodayIntakes((previous) => ({
        ...previous,
        [medication.id]: {
          ...previous[medication.id],
          medicationId: medication.id,
          date: today,
          taken: previousTaken,
        },
      }))

      window.alert(
        error.response?.data?.message ||
          'Не удалось сохранить отметку о приёме.'
      )
    } finally {
      setUpdatingIntakeId(null)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) {
      return
    }

    if (
      !form.name.trim() ||
      !form.dosage.trim() ||
      !form.time ||
      !form.startDate ||
      !form.endDate
    ) {
      setFormError('Заполните все обязательные поля.')
      return
    }

    if (form.startDate > form.endDate) {
      setFormError('Дата начала не может быть позже даты окончания.')
      return
    }

    setFormError('')
    setSaving(true)

    try {
      if (editingId !== null) {
        const id = editingId
        const previousMedications = medications
        const medicationName = form.name.trim()

        const updatedMedication = {
          ...form,
          name: medicationName,
          id,
        }

        setMedications((previous) =>
          previous.map((medication) =>
            medication.id === id
              ? updatedMedication
              : medication
          )
        )

        try {
          const response = await updateMedication(id, {
            ...form,
            name: medicationName,
          })

          setMedications((previous) =>
            previous.map((medication) =>
              medication.id === id
                ? response.data
                : medication
            )
          )

          setLastSaved(new Date().toLocaleTimeString())
          showToast(`Лекарство «${medicationName}» обновлено`)
          resetForm()

          setRefreshKey((previous) => previous + 1)
        } catch (error) {
          setMedications(previousMedications)

          setFormError(
            error.response?.data?.message ||
              'Не удалось изменить лекарство. Изменения отменены.'
          )
        }
      } else {
        const temporaryId = Date.now()
        const medicationName = form.name.trim()

        const temporaryMedication = {
          ...form,
          name: medicationName,
          id: temporaryId,
        }

        setMedications((previous) => [
          ...previous,
          temporaryMedication,
        ])

        try {
          const response = await addMedication({
            ...form,
            name: medicationName,
          })

          setMedications((previous) =>
            previous.map((medication) =>
              medication.id === temporaryId
                ? response.data
                : medication
            )
          )

          setLastSaved(new Date().toLocaleTimeString())
          showToast(`Лекарство «${medicationName}» добавлено`)
          resetForm()

          setRefreshKey((previous) => previous + 1)
        } catch (error) {
          setMedications((previous) =>
            previous.filter(
              (medication) => medication.id !== temporaryId
            )
          )

          setFormError(
            error.response?.data?.message ||
              'Не удалось добавить лекарство. Попробуйте ещё раз.'
          )
        }
      }
    } finally {
      setSaving(false)
    }
  }

  function startEditing(medication) {
    setForm({
      name: medication.name,
      dosage: medication.dosage,
      frequency: medication.frequency,
      time: medication.time,
      startDate: medication.startDate,
      endDate: medication.endDate,
      description: medication.description || '',
    })

    setEditingId(medication.id)
    setFormError('')
    setShowForm(true)
  }

  async function deleteMedication(id) {
    const medication = medications.find(
      (item) => item.id === id
    )

    const confirmed = window.confirm(
      'Вы действительно хотите удалить это лекарство?'
    )

    if (!confirmed) {
      return
    }

    const previousMedications = medications
    const medicationName = medication?.name || 'Лекарство'

    setDeletingId(id)

    setMedications((previous) =>
      previous.filter((item) => item.id !== id)
    )

    try {
      await deleteMedicationFromApi(id)

      setTodayIntakes((previous) => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })

      setLastSaved(new Date().toLocaleTimeString())
      showToast(`Лекарство «${medicationName}» удалено`)

      if (editingId === id) {
        resetForm()
      }

      setRefreshKey((previous) => previous + 1)
    } catch (error) {
      setMedications(previousMedications)

      window.alert(
        error.response?.data?.message ||
          'Не удалось удалить лекарство. Список восстановлен.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setFormError('')
    setShowForm(false)
  }

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loader" />
        <p>Загружаем расписание лекарств...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="loading-screen">
        <p>{error}</p>
        <button
          className="primary-button"
          onClick={() =>
            setRefreshKey((previous) => previous + 1)
          }
        >
          Повторить
        </button>
      </main>
    )
  }

  return (
    <main className="app">
      {notification && (
        <div
          className="toast-notification"
          role="status"
          aria-live="polite"
        >
          <span className="toast-icon">✓</span>
          <span>{notification}</span>
        </div>
      )}

      <header className="header">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h1>Мои лекарства</h1>
            <p>Контроль расписания приёма</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="primary-button"
            onClick={() => {
              setForm(emptyForm)
              setEditingId(null)
              setFormError('')
              setShowForm(true)
            }}
          >
            + Добавить лекарство
          </button>

          <button
            className="secondary-button"
            onClick={onLogout}
          >
            Выйти
          </button>
        </div>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">
            ВАШЕ ЗДОРОВЬЕ — ВАШ ПРИОРИТЕТ
          </p>
          <h2>
            Добро пожаловать, {user?.name || user?.email || 'пользователь'}!
          </h2>
          <p>
            Все лекарства и расписание приёма в одном месте.
          </p>
        </div>
        <div className="welcome-icon">💊</div>
      </section>

      <section className="statistics">
        <article className="stat-card">
          <span className="stat-icon purple">▤</span>
          <div>
            <p>Всего лекарств</p>
            <strong>{medications.length}</strong>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon green">◷</span>
          <div>
            <p>Уникальных времён</p>
            <strong>
              {new Set(
                medications.map((item) => item.time)
              ).size}
            </strong>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon orange">◉</span>
          <div>
            <p>Результатов фильтра</p>
            <strong>{filteredMedications.length}</strong>
          </div>
        </article>
      </section>

      {showForm && (
        <section className="form-card">
          <div className="section-heading">
            <div>
              <h2>
                {editingId !== null
                  ? 'Редактирование лекарства'
                  : 'Новое лекарство'}
              </h2>
              <p>Заполните информацию о препарате</p>
            </div>

            <button
              className="close-button"
              onClick={resetForm}
              disabled={saving}
              type="button"
            >
              ✕
            </button>
          </div>

          {formError && (
            <p className="error-message">{formError}</p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Название*
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Например, Парацетамол"
                  required
                  disabled={saving}
                />
              </label>

              <label>
                Дозировка*
                <input
                  name="dosage"
                  value={form.dosage}
                  onChange={handleChange}
                  placeholder="Например, 500 мг"
                  required
                  disabled={saving}
                />
              </label>

              <label>
                Частота приёма
                <select
                  name="frequency"
                  value={form.frequency}
                  onChange={handleChange}
                  disabled={saving}
                >
                  <option>1 раз в день</option>
                  <option>2 раза в день</option>
                  <option>3 раза в день</option>
                  <option>По назначению врача</option>
                </select>
              </label>

              <label>
                Время приёма*
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </label>

              <label>
                Дата начала*
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </label>

              <label>
                Дата окончания*
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </label>

              <label className="full-width">
                Примечание
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Например, после еды"
                  rows="2"
                  disabled={saving}
                />
              </label>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
                disabled={saving}
              >
                Отмена
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Сохранение...'
                  : editingId !== null
                    ? 'Сохранить изменения'
                    : 'Добавить'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="medications-section">
        <div className="section-heading">
          <div>
            <h2>Расписание лекарств</h2>
            <p>Управляйте списком и временем приёма</p>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="⌕  Поиск по названию..."
          />

          <div className="filter-buttons">
            <button
              className={
                filter === 'all'
                  ? 'filter-button active'
                  : 'filter-button'
              }
              onClick={() => setFilter('all')}
            >
              Все
            </button>

            <button
              className={
                filter === 'morning'
                  ? 'filter-button active'
                  : 'filter-button'
              }
              onClick={() => setFilter('morning')}
            >
              До 12:00
            </button>

            <button
              className={
                filter === 'evening'
                  ? 'filter-button active'
                  : 'filter-button'
              }
              onClick={() => setFilter('evening')}
            >
              С 12:00
            </button>
          </div>
        </div>

        {filteredMedications.length === 0 ? (
          <div className="empty-state">
            <div>🔎</div>
            <h3>Лекарства не найдены</h3>
            <p>
              Измените поисковый запрос или выберите другой фильтр.
            </p>
          </div>
        ) : (
          <div className="medication-list">
            {filteredMedications.map((medication) => {
              const isActiveToday =
                today >= medication.startDate &&
                today <= medication.endDate

              const isTaken =
                todayIntakes[medication.id]?.taken || false

              return (
                <article
                  className="medication-card"
                  key={medication.id}
                >
                  <div className="medication-symbol">💊</div>

                  <div className="medication-info">
                    <h3>{medication.name}</h3>
                    <p className="dosage">{medication.dosage}</p>
                    <p>{medication.frequency}</p>

                    {medication.description && (
                      <p className="description">
                        {medication.description}
                      </p>
                    )}

                    {(medication.startDate ||
                      medication.endDate) && (
                      <p className="dates">
                        {medication.startDate
                          ? new Date(medication.startDate + 'T00:00:00').toLocaleDateString('ru-RU')
                          : 'Дата не указана'}
                        {' — '}
                        {medication.endDate
                          ? new Date(medication.endDate + 'T00:00:00').toLocaleDateString('ru-RU')
                          : 'без даты окончания'}
                      </p>
                    )}
                  </div>

                  <div className="medication-time">
                    <span>Время приёма</span>
                    <strong>{medication.time}</strong>
                  </div>

                  {isActiveToday && (
                    <label className="intake-checkbox">
                      <input
                        type="checkbox"
                        checked={isTaken}
                        onChange={() => handleIntakeChange(medication)}
                        disabled={updatingIntakeId === medication.id}
                      />

                      <span>
                        {updatingIntakeId === medication.id
                          ? 'Сохранение...'
                          : isTaken
                            ? 'Принято'
                            : 'Отметить приём'}
                      </span>
                    </label>
                  )}

                  <div className="card-actions">
                    <button
                      className="icon-button edit"
                      onClick={() => startEditing(medication)}
                      aria-label={`Редактировать ${medication.name}`}
                      title="Редактировать"
                    >
                      ✎
                    </button>

                    <button
                      className="icon-button delete"
                      onClick={() => deleteMedication(medication.id)}
                      disabled={deletingId === medication.id}
                      aria-label={`Удалить ${medication.name}`}
                      title="Удалить"
                    >
                      {deletingId === medication.id ? '…' : '🗑'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <footer className="footer">
        <span>
          Приложение для контроля приёма лекарств
        </span>
        <span>
          {lastSaved
            ? `Последнее сохранение: ${lastSaved}`
            : 'Ожидание изменений'}
        </span>
      </footer>
    </main>
  )
}

export default App