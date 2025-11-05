<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class FileUploadService
{
    public function uploadFile(UploadedFile $file, string $directory, string $disk = 'public'): string
    {
        $filename = $this->generateUniqueFilename($file);
        return $file->storeAs($directory, $filename, $disk);
    }

    public function deleteFile(?string $path, string $disk = 'public'): bool
    {
        if ($path && Storage::disk($disk)->exists($path)) {
            return Storage::disk($disk)->delete($path);
        }
        return false;
    }

    public function updateFile(UploadedFile $newFile, ?string $oldPath, string $directory, string $disk = 'public'): string
    {
        $this->deleteFile($oldPath, $disk);
        return $this->uploadFile($newFile, $directory, $disk);
    }

    protected function generateUniqueFilename(UploadedFile $file): string
    {
        $extension = $file->getClientOriginalExtension();
        $filename = Str::random(40);
        return "{$filename}.{$extension}";
    }

    public function getFileUrl(?string $path, string $disk = 'public'): ?string
    {
        if (!$path) {
            return null;
        }

        return Storage::disk($disk)->url($path);
    }

    public function validateFile(UploadedFile $file, array $allowedMimeTypes, int $maxSize): bool
    {
        if (!in_array($file->getMimeType(), $allowedMimeTypes)) {
            return false;
        }

        if ($file->getSize() > $maxSize) {
            return false;
        }

        return true;
    }
} 