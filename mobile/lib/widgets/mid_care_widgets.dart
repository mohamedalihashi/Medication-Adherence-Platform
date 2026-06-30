import 'package:flutter/material.dart';

import '../utils/theme.dart';



class MidCareLogo extends StatelessWidget {

  final double size;

  final bool showName;

  final Color? nameColor;



  const MidCareLogo({super.key, this.size = 36, this.showName = true, this.nameColor});



  @override

  Widget build(BuildContext context) {

    return Row(

      mainAxisSize: MainAxisSize.min,

      children: [

        Container(

          width: size,

          height: size,

          decoration: BoxDecoration(

            color: AppColors.accentMintLight,

            borderRadius: BorderRadius.circular(size * 0.28),

          ),

          child: Icon(Icons.spa, color: AppColors.primary, size: size * 0.55),

        ),

        if (showName) ...[

          const SizedBox(width: 10),

          Text(

            'Mid Care',

            style: AppText.display('Mid Care', size: size * 0.65, color: nameColor ?? AppColors.primary),

          ),

        ],

      ],

    );

  }

}



class MidCareAppBar extends StatelessWidget implements PreferredSizeWidget {

  final bool showBell;

  final VoidCallback? onBellTap;

  final int notificationCount;



  const MidCareAppBar({super.key, this.showBell = true, this.onBellTap, this.notificationCount = 0});



  @override

  Size get preferredSize => const Size.fromHeight(56);



  @override

  Widget build(BuildContext context) {

    return AppBar(

      backgroundColor: AppColors.background,

      automaticallyImplyLeading: false,

      title: const MidCareLogo(size: 32),

      actions: [

        if (showBell)

          Padding(

            padding: const EdgeInsets.only(right: 12),

            child: Stack(

              children: [

                IconButton(

                  icon: const Icon(Icons.notifications_outlined, color: AppColors.textPrimary),

                  onPressed: onBellTap,

                ),

                if (notificationCount > 0)

                  Positioned(

                    right: 10,

                    top: 10,

                    child: Container(

                      width: 8,

                      height: 8,

                      decoration: const BoxDecoration(color: AppColors.danger, shape: BoxShape.circle),

                    ),

                  ),

              ],

            ),

          ),

      ],

    );

  }

}



class MidCareCard extends StatelessWidget {

  final Widget child;

  final EdgeInsetsGeometry padding;

  final Color? borderColor;

  final double borderWidth;



  const MidCareCard({

    super.key,

    required this.child,

    this.padding = const EdgeInsets.all(16),

    this.borderColor,

    this.borderWidth = 0,

  });



  @override

  Widget build(BuildContext context) {

    return Container(

      width: double.infinity,

      padding: padding,

      decoration: BoxDecoration(

        color: AppColors.card,

        borderRadius: BorderRadius.circular(20),

        border: borderWidth > 0 ? Border(left: BorderSide(color: borderColor ?? AppColors.primary, width: borderWidth)) : null,

        boxShadow: [

          BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 12, offset: const Offset(0, 4)),

        ],

      ),

      child: child,

    );

  }

}



class MidCareBadge extends StatelessWidget {

  final String label;

  final Color bg;

  final Color fg;



  const MidCareBadge(this.label, {super.key, required this.bg, required this.fg});



  factory MidCareBadge.taken(String label) =>

      MidCareBadge(label, bg: AppColors.accentMintLight, fg: AppColors.primary);



  factory MidCareBadge.upcoming(String label) =>

      MidCareBadge(label, bg: const Color(0xFFDCEEF8), fg: AppColors.info);



  factory MidCareBadge.pending(String label) =>

      MidCareBadge(label, bg: AppColors.accentPeach.withOpacity(0.5), fg: const Color(0xFF8B5E3C));



  factory MidCareBadge.active(String label) =>

      MidCareBadge(label, bg: AppColors.accentMintLight, fg: AppColors.primary);



  @override

  Widget build(BuildContext context) {

    return Container(

      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),

      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(20)),

      child: Text(

        label.toUpperCase(),

        style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: fg, letterSpacing: 0.5),

      ),

    );

  }

}



class MidCareBottomNav extends StatelessWidget {

  final int index;

  final ValueChanged<int> onTap;



  const MidCareBottomNav({super.key, required this.index, required this.onTap});



  static const _items = [

    (Icons.home_outlined, Icons.home, 'Home'),

    (Icons.calendar_month_outlined, Icons.calendar_month, 'Schedule'),

    (Icons.medication_outlined, Icons.medication, 'Refills'),

    (Icons.assessment_outlined, Icons.assessment, 'Reports'),

    (Icons.person_outline, Icons.person, 'Profile'),

  ];



  @override

  Widget build(BuildContext context) {

    return Container(

      decoration: BoxDecoration(

        color: Colors.white,

        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.06), blurRadius: 16, offset: const Offset(0, -4))],

      ),

      child: SafeArea(

        child: Padding(

          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),

          child: Row(

            mainAxisAlignment: MainAxisAlignment.spaceAround,

            children: List.generate(_items.length, (i) {

              final active = i == index;

              final item = _items[i];

              return GestureDetector(

                onTap: () => onTap(i),

                behavior: HitTestBehavior.opaque,

                child: AnimatedContainer(

                  duration: const Duration(milliseconds: 200),

                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),

                  decoration: BoxDecoration(

                    color: active ? AppColors.accentMint.withOpacity(0.45) : Colors.transparent,

                    borderRadius: BorderRadius.circular(24),

                  ),

                  child: Column(

                    mainAxisSize: MainAxisSize.min,

                    children: [

                      Icon(active ? item.$2 : item.$1, size: 22, color: active ? AppColors.primary : AppColors.textSecondary),

                      const SizedBox(height: 2),

                      Text(

                        item.$3,

                        style: TextStyle(

                          fontSize: 10,

                          fontWeight: active ? FontWeight.w600 : FontWeight.w500,

                          color: active ? AppColors.primary : AppColors.textSecondary,

                        ),

                      ),

                    ],

                  ),

                ),

              );

            }),

          ),

        ),

      ),

    );

  }

}


