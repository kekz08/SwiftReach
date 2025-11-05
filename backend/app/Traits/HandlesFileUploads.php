<?php

namespace App\Traits;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

trait HandlesFileUploads
{
    protected function uploadFile(UploadedFile $file, string $directory, string $disk = 'public'): string
    {
        return $file->store($directory, $disk);
    }

    protected function deleteFile(?string $path, string $disk = 'public'): bool
    {
        if ($path && Storage::disk($disk)->exists($path)) {
            return Storage::disk($disk)->delete($path);
        }
        return false;
    }

    protected function updateFile(UploadedFile $newFile, ?string $oldPath, string $directory, string $disk = 'public'): string
    {
        $this->deleteFile($oldPath, $disk);
        return $this->uploadFile($newFile, $directory, $disk);
    }
} 