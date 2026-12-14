<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Request;

class AuditLogService
{
    public static function log($userId, $action, $targetTable, $targetId, $details = null)
    {
        AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'target_table' => $targetTable,
            'target_id' => $targetId,
            'details' => $details,
            'ip_address' => Request::ip(),
        ]);
    }
}
