function clsx(...classes) {
    return classes?.filter(Boolean)?.join(' ');
}

export default clsx;
