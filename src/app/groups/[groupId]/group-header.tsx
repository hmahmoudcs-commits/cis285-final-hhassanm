'use client'

import { GroupTabs } from '@/app/groups/[groupId]/group-tabs'
import { ShareButton } from '@/app/groups/[groupId]/share-button'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/use-toast'
import { trpc } from '@/trpc/client'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'
import { useCurrentGroup } from './current-group-context'

export const GroupHeader = () => {
  const { isLoading, groupId, group } = useCurrentGroup()
  const t = useTranslations('Groups')
  const [saving, setSaving] = useState(false)
  const utils = trpc.useUtils()
  const { toast } = useToast()
  const setClosed = trpc.groups.setClosed.useMutation({
    onSuccess: async () => {
      await utils.groups.get.invalidate({ groupId })
    },
    onError: (error) =>
      toast({ description: error.message, variant: 'destructive' }),
  })

  return (
    <div className="flex flex-col justify-between gap-3">
      <h1 className="font-bold text-2xl">
        <Link href={`/groups/${groupId}`}>
          {isLoading ? (
            <Skeleton className="mt-1.5 mb-1.5 h-5 w-32" />
          ) : (
            <div className="flex">{group.name}</div>
          )}
        </Link>
      </h1>

      {group && (
        <div className="flex items-center justify-between gap-2">
          {group.isClosed ? (
            <div
              role="status"
              className="w-full rounded-md border border-amber-500 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950"
            >
              {t('closedBanner')}
            </div>
          ) : (
            <span />
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={saving || setClosed.isPending}
            onClick={async () => {
              setSaving(true)
              try {
                await setClosed.mutateAsync({
                  groupId,
                  isClosed: !group.isClosed,
                })
              } finally {
                setSaving(false)
              }
            }}
          >
            {group.isClosed ? t('reopenGroup') : t('closeGroup')}
          </Button>
        </div>
      )}

      <div className="flex gap-2 justify-between">
        <GroupTabs groupId={groupId} />
        {group && <ShareButton group={group} />}
      </div>
    </div>
  )
}
