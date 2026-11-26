<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

/**
 * Creates (or promotes) a CMS administrator without putting any password in Git.
 *
 *   php artisan cms:create-admin
 *   php artisan cms:create-admin --name="Admin" --email=admin@example.com
 */
class CreateAdminUser extends Command
{
    protected $signature = 'cms:create-admin
                            {--name= : Full name}
                            {--email= : Login email}
                            {--password= : Password (omit to be asked securely)}';

    protected $description = 'Create a CMS administrator account (or reset an existing one)';

    public function handle(): int
    {
        $name = $this->option('name') ?: $this->ask('Name', 'Administrator');
        $email = $this->option('email') ?: $this->ask('Email');
        $password = $this->option('password') ?: $this->secret('Password (min. 8 characters, hidden while typing)');

        if (! $this->option('password')) {
            $confirm = $this->secret('Confirm password');
            if ($confirm !== $password) {
                $this->error('The passwords do not match.');

                return self::FAILURE;
            }
        }

        $validator = Validator::make(
            compact('name', 'email', 'password'),
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255'],
                'password' => ['required', 'string', 'min:8'],
            ]
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $user = User::where('email', $email)->first();

        if ($user && ! $this->confirm("A user with {$email} already exists. Make it an administrator and reset its password?", true)) {
            return self::FAILURE;
        }

        $user ??= new User;
        // password is hashed automatically by the "hashed" cast on the User model.
        $user->forceFill([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            'is_admin' => true,
        ])->save();

        $this->info("Administrator {$email} is ready. Sign in at http://localhost:5173/admin (with npm run dev running)");

        return self::SUCCESS;
    }
}
