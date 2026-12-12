-- FleetCore: users table (structure only, no data)
USE `fleetcore`;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id`           int unsigned NOT NULL AUTO_INCREMENT,
  `name`         varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email`        varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `passwordHash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role`         enum('admin','clerk') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'clerk',
  `is_active`    tinyint(1) NOT NULL DEFAULT '1',
  `created_at`   timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELETE FROM users WHERE email IN ('admin@fleetcore.co.za', 'clerk@fleetcore.co.za');