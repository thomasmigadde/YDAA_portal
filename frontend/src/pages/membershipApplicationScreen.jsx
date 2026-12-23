import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/api'
import { ListStatus, PublicFooter, useApiList } from './ReferenceScreens'

export function MembershipApplicationScreen() {
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const categories = useApiList('/api/membership-categories/')
  const chapters = useApiList('/api/chapters/')
  const applications = useApiList('/api/membership-applications/')
  const [categoryId, setCategoryId] = useState(initialCategory)
  const [chapterId, setChapterId] = useState('')
  const [application, setApplication] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const requiresLogin = applications.error.toLowerCase().includes('credentials')
  const needsProfile =  applications.error.toLowerCase().includes('complete your account profile') 
  const applicationReturnTo = `/member/apply?category= ${categoryId}`
  const [studentProof, setStudentProof] = useState(null)

  const selectedCategory = categories.items.find(
    (category) => category.category_id === Number(categoryId),
  )

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const formData = new FormData()
      formData.append('category_id', categoryId)

      if (selectedCategory?.requires_chapter && chapterId){
        formData.append('chapter_id', chapterId)
      }
      
      if(studentProof){
        formData.append('student_proof', studentProof)
      }

      const result = await api.post(
        '/api/membership-applications/',
        formData,
      )
  

      setApplication(result)
      setMessage('Your membership application has been submitted.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rs-site">
    
      <main className="rs-section rs-tinted rs-membership-page">
        <h1>Apply for membership</h1>
        {applications.loading && <p role="status">Checking your account...</p>}
        {requiresLogin && (
          <p>
            Sign in or create an account to submit an application.{' '}
            <Link to="/login" state={{ from: `/membership/apply?category=${categoryId}` }}>Sign in</Link>
            {' · '}
            <Link to="/register" state={{ from: `/membership/apply?category=${categoryId}` }}>Create account</Link>
          </p>
        )}
        {needsProfile && (
          <p role="status">
            Complete your profile before applying.{' '}
            <Link
              to="/portal#profile"
              state={{ returnTo: applicationReturnTo }}
            >
              Complete profile
            </Link>
          </p>
        )}
        {applications.error && !requiresLogin && !needsProfile && (
          <p role="alert">{applications.error}</p>
        )}
        {applications.items.map((item) => (
          <article className="rs-card" key={item.application_id}>
            <strong>{item.category_name}</strong> · {item.chapter_name} · {item.status}
          </article>
        ))}
        {application && (
          <article className="rs-card" role="status">
            {application.category_name} · {application.chapter_name} · {application.status}
          </article>
        )}
        {!applications.loading && !requiresLogin && !applications.error && !application &&
          !applications.items.some((item) => ['submitted', 'approved', 'more_information'].includes(item.status)) && (
          <form className="rs-card" onSubmit={submitApplication}>
            {message && <p role="alert">{message}</p>}
   <ListStatus
  loading={
    categories.loading ||
    (Boolean(selectedCategory?.requires_chapter) && chapters.loading)
  }
  error={
    categories.error ||
    (selectedCategory?.requires_chapter ? chapters.error : '')
  }
  hasItems={
    categories.items.length > 0 &&
    (!selectedCategory?.requires_chapter || chapters.items.length > 0)
  }
  empty={
    selectedCategory?.requires_chapter
      ? 'Membership categories and chapters must be configured before you can apply.'
      : 'Membership categories must be configured before you can apply.'
  }
/>


<label>
  Membership category
  <select
    value={categoryId}
    onChange={(event) => {
      setCategoryId(event.target.value)
      setChapterId('')
      setStudentProof(null)
    }}
    required
  >
    <option value="">Select a category</option>
    {categories.items.map((category) => (
      <option value={category.category_id} key={category.category_id}>
        {category.category_name}
      </option>
    ))}
  </select>
</label>

{selectedCategory?.requires_chapter && (
  <label>
    Chapter
    <select
      value={chapterId}
      onChange={(event) => setChapterId(event.target.value)}
      required
    >
      <option value="">Select a chapter</option>
      {chapters.items.map((chapter) => (
        <option value={chapter.chapter_id} key={chapter.chapter_id}>
          {chapter.chapter_name} ({chapter.region})
        </option>
      ))}
    </select>
  </label>
)}

{selectedCategory?.requires_student_proof && (
  <label>
    Student proof (PDF, JPG, or PNG; max 5 MB)
    <input
      type="file"
      accept=".pdf,.jpg,.jpeg,.png"
      required
      onChange={(event) =>
        setStudentProof(event.target.files?.[0] || null)
      }
    />
  </label>
)}

<button
  type="submit"
  disabled={
    submitting ||
    !categoryId ||
    (selectedCategory?.requires_chapter &&
      (!chapterId || !chapters.items.length)) ||
    (selectedCategory?.requires_student_proof && !studentProof)
  }
>
  {submitting ? 'Submitting...' : 'Submit application'}
</button>
          </form>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}
