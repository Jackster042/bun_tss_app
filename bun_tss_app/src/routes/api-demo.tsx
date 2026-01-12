import { createFileRoute } from '@tanstack/react-router'
import ApiDemo from '../components/ApiDemo'

export const Route = createFileRoute('/api-demo')({
  component: ApiDemoComponent,
})

function ApiDemoComponent() {
  return <ApiDemo />
}
