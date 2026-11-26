# Haribon CMS — Laravel backend

This folder is the Laravel 12 REST API and CMS backend of the Haribon website.
Setup, commands, API reference and demo steps are in the main [README](../README.md).

Quick start (from this folder, Windows CMD):

```cmd
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan cms:create-admin
php artisan serve
```
