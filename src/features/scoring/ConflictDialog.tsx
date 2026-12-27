import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'

export const ConflictDialog = ({ onResolve }: { onResolve: (keep: 'mine' | 'theirs') => void }) => (
  <Dialog title="Two different scores">
    <p className="mb-5">
      This match was also scored on another device. Choose the score to keep. The other one will be replaced.
    </p>
    <div className="grid gap-3">
      <Button onClick={() => onResolve('mine')}>Keep the score on this device</Button>
      <Button variant="outline" onClick={() => onResolve('theirs')}>
        Use the other device's score
      </Button>
    </div>
  </Dialog>
)
