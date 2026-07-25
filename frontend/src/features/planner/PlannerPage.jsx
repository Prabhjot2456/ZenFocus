import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { usePlannerStore } from '../../stores/plannerStore'
import { generateId, formatDate } from '../../utils/helpers'
import { FiPlus, FiCheck, FiTrash2, FiCalendar, FiFlag, FiBook, FiClock } from 'react-icons/fi'

const COLORS = ['#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899']
const PRIORITY_COLORS = { high: 'bg-red-500/10 text-red-500 border border-red-500/20', medium: 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20', low: 'bg-green-500/10 text-green-500 border border-green-500/20' }
const FILTERS = ['All', 'Today', 'Upcoming', 'Completed']

export default function PlannerPage() {
  const { subjects, tasks, addSubject, removeSubject, addTask, removeTask, toggleTask } = usePlannerStore()
  const [filter, setFilter] = useState('All')
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', color: COLORS[0] })
  const [newTask, setNewTask] = useState({ title: '', description: '', subjectId: '', priority: 'medium', deadline: '', estimatedMinutes: 30 })

  const today = new Date().toISOString().split('T')[0]

  const filteredTasks = tasks.filter(t => {
    if (filter === 'Today') return t.deadline === today && !t.isCompleted
    if (filter === 'Upcoming') return t.deadline > today && !t.isCompleted
    if (filter === 'Completed') return t.isCompleted
    return true
  }).sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1
    const pOrder = { high: 0, medium: 1, low: 2 }
    return pOrder[a.priority] - pOrder[b.priority]
  })

  const handleAddSubject = () => {
    if (!newSubject.name.trim()) return
    addSubject({ id: generateId(), name: newSubject.name, color: newSubject.color })
    setNewSubject({ name: '', color: COLORS[0] })
    setShowSubjectModal(false)
  }

  const handleAddTask = () => {
    if (!newTask.title.trim()) return
    addTask({ ...newTask, id: generateId(), isCompleted: false, createdAt: new Date().toISOString(), completedAt: null, order: tasks.length })
    setNewTask({ title: '', description: '', subjectId: '', priority: 'medium', deadline: '', estimatedMinutes: 30 })
    setShowTaskModal(false)
  }

  const getSubject = (id) => subjects.find(s => s.id === id)
  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }

  return (
    <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.08 } } }} className="space-y-6">
      {/* Header */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Study Planner</h1>
          <p className="text-gray-400 mt-1">Organize your tasks and track progress</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowSubjectModal(true)} icon={<FiBook />}>Subject</Button>
          <Button variant="primary" onClick={() => setShowTaskModal(true)} icon={<FiPlus />}>New Task</Button>
        </div>
      </motion.div>

      {/* Subjects */}
      {subjects.length > 0 && (
        <motion.div variants={fadeUp} className="flex gap-2 flex-wrap">
          {subjects.map(s => (
            <div key={s.id} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-gray-300">{s.name}</span>
              <button onClick={() => removeSubject(s.id)} className="text-gray-400 hover:text-red-500 ml-1"><FiTrash2 size={12} /></button>
            </div>
          ))}
        </motion.div>
      )}

      {/* Filter tabs */}
      <motion.div variants={fadeUp} className="flex gap-2">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${filter === f ? 'bg-primary/20 text-white border-primary shadow-[0_0_8px_rgba(124,58,237,0.5)]' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </motion.div>

      {/* Tasks */}
      <motion.div variants={fadeUp} className="space-y-3">
        <AnimatePresence>
          {filteredTasks.length > 0 ? filteredTasks.map(task => {
            const subj = getSubject(task.subjectId)
            return (
              <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.2 }}>
                <Card className={`p-4 ${task.isCompleted ? 'opacity-60' : ''}`}>
                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleTask(task.id)}
                      className={`w-5 h-5 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${task.isCompleted ? 'bg-primary border-primary' : 'border-gray-300 dark:border-dark-border hover:border-primary'}`}>
                      {task.isCompleted && <FiCheck size={12} className="text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={`font-medium text-white ${task.isCompleted ? 'line-through text-gray-500' : ''}`}>{task.title}</h3>
                        <button onClick={() => removeTask(task.id)} className="text-gray-500 hover:text-red-500 flex-shrink-0"><FiTrash2 size={14} /></button>
                      </div>
                      {task.description && <p className="text-sm text-gray-400 mt-0.5">{task.description}</p>}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {subj && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: subj.color }}>{subj.name}</span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}>
                          <FiFlag size={10} className="inline mr-1" />{task.priority}
                        </span>
                        {task.deadline && (
                          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                            <FiCalendar size={10} />{formatDate(task.deadline)}
                          </span>
                        )}
                        {task.estimatedMinutes && (
                          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                            <FiClock size={10} />{task.estimatedMinutes}m
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )
          }) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <div className="text-5xl mb-4 opacity-50">📋</div>
              <h3 className="text-lg font-semibold text-white">No tasks yet</h3>
              <p className="text-gray-400 mt-1">Create a task to get started</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Add Subject Modal */}
      <Modal isOpen={showSubjectModal} onClose={() => setShowSubjectModal(false)} title="Add Subject">
        <div className="space-y-4">
          <Input label="Subject Name" value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="e.g., Mathematics" />
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setNewSubject({ ...newSubject, color: c })}
                  className={`w-8 h-8 rounded-full transition-transform ${newSubject.color === c ? 'scale-125 ring-2 ring-offset-2 ring-primary dark:ring-offset-dark-bg' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <Button variant="primary" onClick={handleAddSubject} className="w-full">Add Subject</Button>
        </div>
      </Modal>

      {/* Add Task Modal */}
      <Modal isOpen={showTaskModal} onClose={() => setShowTaskModal(false)} title="New Task" size="md">
        <div className="space-y-4">
          <Input label="Title" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="Task title" />
          <Input label="Description" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} placeholder="Optional description" />
          {subjects.length > 0 && (
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Subject</label>
              <select value={newTask.subjectId} onChange={(e) => setNewTask({ ...newTask, subjectId: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-900 dark:text-white text-sm">
                <option value="">None</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Priority</label>
            <div className="flex gap-2">
              {['low', 'medium', 'high'].map(p => (
                <button key={p} onClick={() => setNewTask({ ...newTask, priority: p })}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all ${newTask.priority === p ? 'gradient-primary text-white' : 'bg-gray-100 dark:bg-dark-card text-gray-600 dark:text-gray-400'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <Input label="Deadline" type="date" value={newTask.deadline} onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })} />
          <Input label="Estimated Time (minutes)" type="number" value={newTask.estimatedMinutes} onChange={(e) => setNewTask({ ...newTask, estimatedMinutes: +e.target.value })} />
          <Button variant="primary" onClick={handleAddTask} className="w-full">Create Task</Button>
        </div>
      </Modal>
    </motion.div>
  )
}
