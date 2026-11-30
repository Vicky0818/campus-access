import { AlertIcon, CheckIcon } from './Icons'

// Status shown like a sign plate: yellow hazard plate for "Still present", mint plate for "Cleared".
export default function StatusPlate({ status }) {
  const cleared = status === 'Cleared'
  return (
    <span className={cleared ? 'status-plate cleared' : 'status-plate present'}>
      {cleared ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
      {status}
    </span>
  )
}
